import { ExecutionContext, Module } from '@nestjs/common';
import type { Request } from 'express';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuditLogModule } from './audit-logs/audit-log.module';
import { AuthModule } from './auth/auth.module';
import { BlogPostsModule } from './blog-posts/blog-posts.module';
import { CategoriesModule } from './categories/categories.module';
import { EditorialModule } from './editorial/editorial.module';
import { HealthModule } from './health/health.module';
import { MediaModule } from './media/media.module';
import { PrismaModule } from './prisma/prisma.module';
import { SiteSettingsModule } from './site-settings/site-settings.module';
import { SlugRedirectsModule } from './slug-redirects/slug-redirects.module';
import { StorageModule } from './storage/storage.module';
import { UsersModule } from './users/users.module';

function isPrivateIp(ip: string | undefined): boolean {
  if (!ip) return false;
  const v4 = ip.replace(/^::ffff:/, '');
  return (
    v4 === '127.0.0.1' ||
    v4 === '::1' ||
    v4.startsWith('10.') ||
    v4.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(v4)
  );
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', limit: 100, ttl: 60_000 }],
      // Server-side rendering calls from the Next.js container hit the API
      // directly over the private Docker network; without this they would all
      // share one rate-limit bucket. Public traffic arrives through the proxy
      // and is still limited per real client IP (see TRUST_PROXY in main.ts).
      skipIf: (context: ExecutionContext) =>
        process.env.THROTTLE_SKIP_PRIVATE_IPS === 'true' &&
        isPrivateIp(context.switchToHttp().getRequest<Request>().ip),
    }),
    PrismaModule,
    AuditLogModule,
    StorageModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    BlogPostsModule,
    MediaModule,
    SiteSettingsModule,
    SlugRedirectsModule,
    HealthModule,
    EditorialModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
