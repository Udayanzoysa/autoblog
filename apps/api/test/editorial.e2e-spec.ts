import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { EditorialPublisherService } from '../src/editorial/editorial-publisher.service';
import { PrismaService } from '../src/prisma/prisma.service';

const databaseUrl = process.env.EDITORIAL_E2E_DATABASE_URL;
const describeWithTestDatabase = databaseUrl ? describe : describe.skip;

describeWithTestDatabase('Editorial workflow (isolated PostgreSQL)', () => {
  const runId = randomUUID().slice(0, 8);
  const reviewers = [
    `reviewer-one-${runId}@example.com`,
    `reviewer-two-${runId}@example.com`,
  ];
  const key = randomUUID().replaceAll('-', '');
  const workflow = '/api/v1/internal/editorial';
  const admin = '/api/v1/admin/editorial';
  let app: INestApplication<App>;
  let storagePath: string;
  let prisma: PrismaService;
  let config: ConfigService;

  beforeAll(async () => {
    storagePath = await mkdtemp(join(tmpdir(), 'walletbriefly-editorial-e2e-'));
    config = new ConfigService({
      DATABASE_URL: databaseUrl,
      STORAGE_PATH: storagePath,
      STORAGE_ADAPTER: 'local',
      JWT_SECRET: randomUUID(),
      EDITORIAL_WORKFLOW_KEY: key,
      EDITORIAL_REVIEWERS: reviewers.join(','),
      EDITORIAL_PUBLISH_ENABLED: 'false',
    });
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(ConfigService)
      .useValue(config)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app?.close();
    if (storagePath) await rm(storagePath, { recursive: true, force: true });
  });

  it('reviews exact revisions, publishes once in the assigned slot, and expires a missed slot', async () => {
    const api = request(app.getHttpServer());
    const reviewer = await prisma.user.create({
      data: { email: reviewers[0], name: 'Reviewer', passwordHash: 'unused' },
    });
    const nonReviewer = await prisma.user.create({
      data: {
        email: `staff-${runId}@example.com`,
        name: 'Staff',
        passwordHash: 'unused',
      },
    });
    const jwt = app.get(JwtService);
    const token = jwt.sign({ sub: reviewer.id });
    const outsider = jwt.sign({ sub: nonReviewer.id });
    const category = await prisma.category.create({
      data: { name: `Test ${runId}`, slug: `test-${runId}` },
    });
    const fields = {
      title: 'How a test emergency fund works',
      slug: `emergency-fund-${runId}`,
      excerpt:
        'A practical test article about saving cash for unexpected bills.',
      content: `<h2>Start with a budget</h2><p>${'Put part of each regular paycheck into the emergency fund. '.repeat(7)}</p>`,
      metaTitle: 'How to start an emergency fund',
      metaDescription:
        'A step by step explanation of setting a savings target for unexpected bills.',
    };
    const draft = {
      ...fields,
      externalId: `test-${runId}`,
      categoryIds: [category.id],
      sources: [
        {
          title: 'Example Savings Guide',
          url: 'https://www.consumerfinance.gov/consumer-tools/savings/',
        },
        { title: 'Example Budget Guide', url: 'https://www.usa.gov/budgeting' },
      ],
    };
    const lastBookedSlot = await prisma.editorialDraft.findFirst({
      where: { scheduledAt: { not: null } },
      orderBy: { scheduledAt: 'desc' },
      select: { scheduledAt: true },
    });
    const slot = new Date(
      Math.max(Date.now(), lastBookedSlot?.scheduledAt?.getTime() ?? 0),
    );
    slot.setUTCDate(slot.getUTCDate() + 1);
    slot.setUTCHours(2, 30, 0, 0);
    const send = (id: string, revision: number, index: number) =>
      api
        .post(`${workflow}/deliveries`)
        .set('X-Editorial-Key', key)
        .send({
          draftId: id,
          revision,
          recipient: reviewers[index],
          threadId: `thread-${id}-${revision}-${index}`,
          messageId: `sent-${id}-${revision}-${index}`,
        });
    const approve = (id: string, revision: number, at = slot) =>
      api
        .post(`${admin}/${id}/approve`)
        .set('Authorization', `Bearer ${token}`)
        .send({ revision, scheduledAt: at.toISOString() });

    await api.post(`${workflow}/drafts`).send(draft).expect(403);
    await api.get(admin).expect(401);
    await api.get(admin).set('Authorization', `Bearer ${outsider}`).expect(403);
    await api
      .post(`${workflow}/drafts`)
      .set('X-Editorial-Key', key)
      .send({ ...draft, sources: [draft.sources[0]] })
      .expect(400);
    const submitted = await api
      .post(`${workflow}/drafts`)
      .set('X-Editorial-Key', key)
      .send(draft)
      .expect(201);
    const id = (submitted.body as { data: { id: string } }).data.id;
    await api
      .post(`${workflow}/drafts`)
      .set('X-Editorial-Key', key)
      .send(draft)
      .expect(201, submitted.body);
    await api.get(`/api/v1/posts/${fields.slug}`).expect(404);
    const pending = await api
      .get(`${workflow}/pending-deliveries`)
      .set('X-Editorial-Key', key)
      .expect(200);
    expect(
      (pending.body as { data: { draftId: string }[] }).data.filter(
        (item) => item.draftId === id,
      ),
    ).toHaveLength(2);
    await send(id, 1, 0).expect(201);
    await approve(id, 1).expect(409);
    await send(id, 1, 1).expect(201);
    await approve(id, 1).expect(201);

    const image = await sharp({
      create: { width: 64, height: 64, channels: 3, background: '#2d9874' },
    })
      .png()
      .toBuffer();
    const reply = {
      from: reviewers[0],
      threadId: `thread-${id}-1-0`,
      messageId: `reply-${id}`,
      imageBase64: image.toString('base64'),
      fileName: 'cover.png',
    };
    const attach = (body: typeof reply) =>
      api.post(`${workflow}/images`).set('X-Editorial-Key', key).send(body);
    await attach({ ...reply, from: reviewers[1] }).expect(403);
    await attach({
      ...reply,
      imageBase64: Buffer.from('plain text').toString('base64'),
    }).expect(400);
    await attach(reply).expect(201, { data: { draftId: id, revision: 2 } });
    await attach(reply).expect(201, { data: { duplicate: true } });
    await approve(id, 1).expect(409);
    await approve(id, 2).expect(409);
    await api
      .get(`${admin}/${id}/image?revision=1`)
      .set('Authorization', `Bearer ${token}`)
      .expect(409);
    await api
      .get(`${admin}/${id}/image?revision=2`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect('Content-Type', /image\/webp/)
      .expect('Cache-Control', 'private, no-store');
    expect(
      await prisma.mediaAsset.count({ where: { uploadedById: reviewer.id } }),
    ).toBe(0);

    await api
      .patch(`${admin}/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...fields,
        title: 'A reviewed emergency fund guide',
        revision: 2,
      })
      .expect(200);
    await send(id, 3, 0).expect(201);
    await send(id, 3, 1).expect(201);
    await approve(id, 3, new Date(slot.getTime() + 60_000)).expect(400);
    await approve(id, 3).expect(201);

    const secondDraft = await api
      .post(`${workflow}/drafts`)
      .set('X-Editorial-Key', key)
      .send({
        ...draft,
        externalId: `${draft.externalId}-other`,
        slug: `${draft.slug}-other`,
      })
      .expect(201);
    const other = (secondDraft.body as { data: { id: string } }).data.id;
    await send(other, 1, 0).expect(201);
    await send(other, 1, 1).expect(201);
    await approve(other, 1).expect(409);
    const evening = new Date(slot.getTime() + 12 * 60 * 60_000);
    await approve(other, 1, evening).expect(201);

    const publisher = app.get(EditorialPublisherService);
    await publisher.publishDue(slot);
    await api.get(`/api/v1/posts/${fields.slug}`).expect(404);
    config.set('EDITORIAL_PUBLISH_ENABLED', 'true');
    await publisher.publishDue(new Date(slot.getTime() - 1));
    await api.get(`/api/v1/posts/${fields.slug}`).expect(404);
    await Promise.all([publisher.publishDue(slot), publisher.publishDue(slot)]);
    const published = await api.get(`/api/v1/posts/${fields.slug}`).expect(200);
    const publicPost = published.body as {
      data: { featuredImageUrl: string; content: string };
    };
    expect(publicPost).toMatchObject({
      data: {
        title: 'A reviewed emergency fund guide',
        author: {
          name: 'Nadeesh De Zoysa',
          jobTitle: 'Senior Account',
          employer: {
            name: 'Techwing Cloud',
            description: 'Software solutions company',
          },
        },
        metaTitle: fields.metaTitle,
      },
    });
    expect(publicPost.data.featuredImageUrl).toContain('.webp');
    expect(publicPost.data.content).toContain('<h2>Sources</h2>');
    expect(
      await prisma.blogPost.findUnique({ where: { slug: fields.slug } }),
    ).toMatchObject({ authorId: reviewer.id });
    expect(
      await prisma.mediaAsset.count({ where: { uploadedById: reviewer.id } }),
    ).toBe(1);
    await publisher.publishDue(new Date(evening.getTime() + 11 * 60_000));
    await api.get(`/api/v1/posts/${fields.slug}-other`).expect(404);
    expect(
      await prisma.editorialDraft.findUnique({ where: { id: other } }),
    ).toMatchObject({ status: 'MISSED' });
  });

  it.each([
    ['old-admin', 'Supe Admin', 'Nadeesh De Zoysa'],
    ['default-admin', 'Super Admin', 'Nadeesh De Zoysa'],
    ['staff', 'Staff Writer', 'Staff Writer'],
  ])('returns the correct public byline for %s', async (label, name, byline) => {
    const slug = `manual-author-${runId}-${label}`;
    const author = await prisma.user.create({
      data: { email: `${slug}@example.com`, name, passwordHash: 'unused' },
    });
    await prisma.blogPost.create({
      data: {
        slug,
        title: 'Manual article byline',
        excerpt: 'An article with a manual author.',
        content: '<p>Article text</p>',
        authorId: author.id,
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });

    const response = await request(app.getHttpServer())
      .get(`/api/v1/posts/${slug}`)
      .expect(200);
    expect(response.body).toMatchObject({ data: { author: { name: byline } } });
  });
});
