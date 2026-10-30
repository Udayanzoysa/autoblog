import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  PrismaClient,
  PostSource,
  PostStatus,
  UserRole,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { deflateSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { DEFAULT_SITE_SETTINGS } from '../src/site-settings/site-settings.defaults';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const CATEGORIES = [
  {
    name: 'Budgeting & Saving',
    slug: 'budgeting-saving',
    description: 'Cash flow systems, emergency funds, and conscious spending frameworks',
  },
  {
    name: 'Investing',
    slug: 'investing',
    description: 'Index funds, asset allocation, equities, and long-term portfolio growth',
  },
  {
    name: 'Retirement & FIRE',
    slug: 'retirement-fire',
    description: 'Financial independence, safe withdrawal rates, and retirement accounts',
  },
  {
    name: 'Tax Strategy',
    slug: 'tax-strategy',
    description: 'Tax-advantaged accounts, harvesting, and keeping more of what you earn',
  },
  {
    name: 'Debt & Credit',
    slug: 'debt-credit',
    description: 'Payoff strategies, credit score optimization, and smart borrowing',
  },
  {
    name: 'Real Estate & Housing',
    slug: 'real-estate',
    description: 'Rent vs. buy math, mortgages, and real estate investing',
  },
  {
    name: 'Income & Career',
    slug: 'income-career',
    description: 'Salary negotiation, equity compensation, and diversifying income streams',
  },
  {
    name: 'Financial Psychology',
    slug: 'financial-psychology',
    description: 'Money mindset, behavioral biases, and avoiding lifestyle creep',
  },
];

/** Demo hero dimensions — large enough for LCP/next/image, still cheap to seed. */
const DEMO_IMAGE_WIDTH = 960;
const DEMO_IMAGE_HEIGHT = 540;

const DEMO_IMAGE_COLORS: Array<[number, number, number]> = [
  [24, 68, 56],
  [28, 58, 82],
  [46, 42, 96],
  [72, 52, 28],
  [36, 48, 78],
  [58, 36, 68],
];

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([length, typeBuf, data, crc]);
}

/** Compressed RGB PNG with a soft gradient (no external image deps). */
function createDemoPng(colorIndex: number): Buffer {
  const [baseR, baseG, baseB] =
    DEMO_IMAGE_COLORS[colorIndex % DEMO_IMAGE_COLORS.length];
  const width = DEMO_IMAGE_WIDTH;
  const height = DEMO_IMAGE_HEIGHT;
  const rowSize = 1 + width * 3;
  const raw = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowSize;
    raw[rowStart] = 0;
    const u = y / (height - 1);
    for (let x = 0; x < width; x += 1) {
      const t = x / (width - 1);
      const i = rowStart + 1 + x * 3;
      const glow = 0.35 + 0.45 * t + 0.2 * (1 - u);
      raw[i] = Math.min(255, Math.round(baseR * glow + 40 * t));
      raw[i + 1] = Math.min(255, Math.round(baseG * glow + 30 * (1 - u)));
      raw[i + 2] = Math.min(255, Math.round(baseB * glow + 55 * u));
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 6 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

interface DemoPost {
  title: string;
  slug: string;
  excerpt: string;
  categorySlugs: string[];
  imageIndex: number;
  content: string;
  daysAgo: number;
  metaKeywords: string[];
}

const DEMO_POSTS: DemoPost[] = [
  {
    title:
      'The 50/30/20 Rule Is Broken: A Modern Cash Flow System for High Inflation',
    slug: 'modern-cash-flow-system-beyond-50-30-20',
    excerpt:
      'Why static percentage budgets fail when housing and groceries surge — and how to build an automated "Pay Yourself First" cash flow architecture instead.',
    categorySlugs: ['budgeting-saving', 'financial-psychology'],
    imageIndex: 0,
    daysAgo: 1,
    metaKeywords: ['Budgeting', 'CashFlow', 'SavingMoney', 'PersonalFinance'],
    content: `<h2>Why fixed ratios break in the real world</h2>
<p>The classic 50/30/20 budget — 50% needs, 30% wants, 20% savings — was designed for an era of cheaper housing and predictable fixed costs. In high-cost metros or periods of sticky inflation, essential living expenses easily consume 60% to 65% of take-home pay, leaving people feeling like they have failed before the month even begins.</p>
<blockquote><p>A budget that relies on daily willpower and spreadsheet guilt will always lose to a system built on automated routing.</p></blockquote>
<p>Instead of tracking every coffee purchase across thirty categories, modern personal finance favors a <strong>Reverse Budget</strong> (or Conscious Spending Plan) that automates wealth building on payday.</p>
<h2>The 4-Bucket Automated Cash Flow Architecture</h2>
<p>Rather than micromanaging discretionary categories, route your paycheck automatically the morning it hits your checking account:</p>
<pre><code>Paycheck Arrives (Day 1)
  ├── 1. Fixed Obligations Account (Rent/Mortgage, Utilities, Insurance, Minimum Debt)
  ├── 2. Automated Wealth Transfers (401k, Roth IRA, Brokerage Index Funds)
  ├── 3. Short-Term Sinking Funds (HYSA: Emergency Fund, Travel, Car Repairs, Annual Bills)
  └── 4. Guilt-Free Spending Card (Whatever remains is yours to spend to $0)
</code></pre>
<ul>
<li><strong>Isolate fixed bills:</strong> Keep a dedicated checking buffer so bill autopay never collides with weekend dining.</li>
<li><strong>Price irregular expenses monthly:</strong> A $1,200 annual car insurance premium is not an "unexpected emergency" — it is a $100/month sinking fund transfer.</li>
<li><strong>Automate the savings rate increase:</strong> Escalate your automated investment transfer by 1% every time you get a raise.</li>
</ul>
<h2>When to audit your numbers</h2>
<p>You only need to do deep expense forensics twice a year: when negotiating recurring subscriptions and insurance rates, or when a major life change shifts your fixed housing or childcare costs.</p>`,
  },
  {
    title: 'Three-Fund Portfolio Mastery: Why Simple Index Investing Still Beats Complexity',
    slug: 'three-fund-portfolio-index-investing-guide',
    excerpt:
      'How a low-cost combination of U.S. total market, international equities, and bonds outperforms 85% of actively managed funds over a 20-year horizon.',
    categorySlugs: ['investing', 'retirement-fire'],
    imageIndex: 1,
    daysAgo: 2,
    metaKeywords: ['IndexFunds', 'Bogleheads', 'AssetAllocation', 'Investing'],
    content: `<h2>The high cost of trying to be clever</h2>
<p>Wall Street markets complexity as sophistication. Between thematic ETFs, individual stock picking, and tactical sector rotation, everyday investors are constantly tempted to tinker. Yet SPIVA scorecards show that over 15- to 20-year periods, roughly 85% to 90% of active fund managers underperform their benchmark index after fees.</p>
<blockquote><p>In investing, you get what you don't pay for. Every basis point in expense ratios and turnover drag compounds against your retirement.</p></blockquote>
<h2>Anatomy of the Boglehead Three-Fund Portfolio</h2>
<p>By holding just three broad-market, low-cost index funds, you capture thousands of global companies while eliminating single-stock risk and manager fees:</p>
<pre><code>Core Asset Allocation Example (Moderate Growth / Age 35):
- 60% Total U.S. Stock Market Index (e.g., VTI / FSKAX) — Expense Ratio ~0.015%-0.03%
- 25% Total International Stock Index (e.g., VXUS / FTIHX) — Global diversification
- 15% Total Bond Market Index (e.g., BND / FXNAX) — Volatility dampener &amp; dry powder
</code></pre>
<ul>
<li><strong>Broad diversification:</strong> Owning over 10,000 global equities across every sector and market cap.</li>
<li><strong>Tax efficiency:</strong> Broad index funds have rock-bottom internal turnover, minimizing capital gains distributions in taxable accounts.</li>
<li><strong>Behavioral durability:</strong> You never have to wonder whether your fund manager lost their edge during a drawdown.</li>
</ul>
<h2>How to rebalance without triggering unnecessary taxes</h2>
<p>Rebalance once a year — or when an asset class drifts more than 5 percentage points from its target. Direct new contributions into the lagging asset class first, and perform any sell-to-rebalance trades inside tax-advantaged accounts like your 401(k) or IRA so you never realize taxable capital gains.</p>`,
  },
  {
    title: 'Building a Tiered Emergency Fund: Balancing Liquidity and High Yield',
    slug: 'tiered-emergency-fund-strategy-hysa-treasuries',
    excerpt:
      'Stop leaving six months of cash in a 0.01% checking account. Learn how to structure a 3-tier liquidity ladder using HYSAs, Treasury bills, and money market funds.',
    categorySlugs: ['budgeting-saving', 'tax-strategy'],
    imageIndex: 2,
    daysAgo: 3,
    metaKeywords: ['EmergencyFund', 'HYSA', 'TreasuryBills', 'CashManagement'],
    content: `<h2>Why one big pile of cash is suboptimal</h2>
<p>Financial advice usually stops at "save three to six months of living expenses." While essential, holding $25,000 or $40,000 in a traditional brick-and-mortar bank account earning 0.01% APY quietly costs you over $1,200 a year in lost purchasing power.</p>
<p>At the same time, locking all of your safety net into illiquid assets defeats the purpose of an emergency fund. The solution is a <strong>Tiered Liquidity Ladder</strong>.</p>
<h2>The 3-Tier Cash Reserve Structure</h2>
<ul>
<li><strong>Tier 1 — Immediate Buffer (2–4 weeks of expenses):</strong> Held in your primary checking account to prevent overdrafts and cover same-day debit needs.</li>
<li><strong>Tier 2 — Core High-Yield Savings (2–3 months of expenses):</strong> Held in an FDIC-insured High-Yield Savings Account (HYSA) or brokerage Money Market Fund with 1–2 business day ACH transfer speed.</li>
<li><strong>Tier 3 — Extended Reserve (Months 4–6+):</strong> Held in a rolling 4-week or 13-week U.S. Treasury Bill (T-Bill) ladder or Treasury ETF (such as SGOV/USFR), where interest is <strong>exempt from state and local income taxes</strong>.</li>
</ul>
<blockquote><p>Your emergency fund is insurance, not an investment — but insurance shouldn't pay a lazy tax to banks offering 0.01% APY.</p></blockquote>`,
  },
  {
    title: 'The Tax-Advantaged Waterfall: Which Account Should Your Next Dollar Go Into?',
    slug: 'tax-advantaged-investing-waterfall-order-of-operations',
    excerpt:
      '401(k) match, HSA, Roth IRA, or taxable brokerage? A clear step-by-step order of operations to legally minimize your lifetime tax burden.',
    categorySlugs: ['tax-strategy', 'investing'],
    imageIndex: 3,
    daysAgo: 4,
    metaKeywords: ['TaxStrategy', 'RothIRA', 'HSA', '401k', 'Retirement'],
    content: `<h2>Asset location matters as much as asset allocation</h2>
<p>Two households earning the exact same salary and buying the exact same S&amp;P 500 index fund can end up with hundreds of thousands of dollars in net worth difference at retirement simply based on <em>which account wrapper</em> they prioritized first.</p>
<h2>The 6-Step Investment Priority Waterfall</h2>
<pre><code>Step 1: 401(k) / 403(b) up to Full Employer Match (Instant 50%–100% guaranteed return)
Step 2: High-Interest Debt Payoff (Anything above 7%–8% APR)
Step 3: Health Savings Account (HSA) — Triple Tax Advantage (Deductible in, tax-free growth, tax-free medical withdrawals)
Step 4: Roth IRA or Backdoor Roth IRA — Tax-free compounding and flexible principal access
Step 5: Max Out Remaining 401(k) / 403(b) Space (Plus Mega Backdoor Roth if available)
Step 6: Taxable Brokerage Account — Unlimited contributions, long-term capital gains rates, and tax-loss harvesting
</code></pre>
<h2>Why the HSA is the secret stealth retirement account</h2>
<p>If you are enrolled in an eligible High-Deductible Health Plan (HDHP) and can afford to pay current medical copays out of pocket, you can invest your HSA balance into low-cost index funds, save your medical receipts digitally, and reimburse yourself tax-free decades later.</p>`,
  },
  {
    title: 'Debt Avalanche vs. Debt Snowball: The Math vs. Psychology of Getting Debt-Free',
    slug: 'debt-avalanche-vs-snowball-payoff-strategy',
    excerpt:
      'When paying the highest interest rate first saves thousands — and when knocking out small balances first is the smarter behavioral move.',
    categorySlugs: ['debt-credit', 'financial-psychology'],
    imageIndex: 4,
    daysAgo: 5,
    metaKeywords: ['DebtPayoff', 'CreditCards', 'DebtAvalanche', 'DebtSnowball'],
    content: `<h2>The two proven frameworks for eliminating debt</h2>
<p>When juggling multiple credit cards, student loans, and auto loans, spreading extra payments evenly across all balances dilutes your progress. Focused payoff strategies require paying minimums on everything except a single target debt.</p>
<ul>
<li><strong>The Debt Avalanche (Math Optimal):</strong> Direct every extra dollar toward the debt with the <em>highest interest rate (APR)</em>. Once eliminated, roll that entire payment into the next highest APR.</li>
<li><strong>The Debt Snowball (Behavior Optimal):</strong> Direct every extra dollar toward the <em>smallest total balance</em> first, regardless of interest rate, to score quick psychological wins and free up monthly cash flow requirements.</li>
</ul>
<blockquote><p>Personal finance is 20% head knowledge and 80% behavior. The best debt payoff plan is the one you don't quit in month three.</p></blockquote>
<h2>The Hybrid Cash-Flow Approach</h2>
<p>If you have a tiny nuisance balance ($300–$800) cluttering your mental bandwidth, wipe it out first in 30 days to simplify your accounts — then immediately switch to the Debt Avalanche to attack 22%+ APR credit card debt and save the maximum amount in interest.</p>`,
  },
  {
    title: 'Calculating Your True FIRE Number: Safe Withdrawal Rates and Coast FIRE Explained',
    slug: 'calculating-your-fire-number-safe-withdrawal-rate-coast-fire',
    excerpt:
      'How the 4% Rule works, why sequence-of-returns risk matters, and how reaching "Coast FIRE" lets you downshift your career decades before age 65.',
    categorySlugs: ['retirement-fire', 'investing'],
    imageIndex: 5,
    daysAgo: 6,
    metaKeywords: ['FIREMovement', 'CoastFIRE', 'RetirementPlanning', '4PercentRule'],
    content: `<h2>From annual spending to your Financial Independence number</h2>
<p>Financial Independence (FI) is not measured by your age or your salary — it is a simple ratio of your invested net worth to your annual living expenses. Based on the Trinity Study's 4% Safe Withdrawal Rate (SWR), your baseline FI number is <strong>25x your annual expenses</strong>.</p>
<pre><code>Annual Spending: $60,000 / year
Baseline FIRE Target (25x / 4.0% SWR): $1,500,000
Conservative Early Retirement Target (28.5x / 3.5% SWR): $1,710,000
</code></pre>
<h2>Why Coast FIRE is the most underrated milestone</h2>
<p>Long before you hit $1.5M, you will cross your <strong>Coast FIRE</strong> threshold: the point where your existing retirement portfolio, left untouched to compound at a real 6%–7% annual return, will naturally grow to your full retirement goal by age 60 without you ever contributing another dime.</p>
<p>Once you hit Coast FIRE in your late 20s or 30s, your active income only needs to cover your current living expenses — unlocking the freedom to switch to lower-stress work, start a business, or work part-time.</p>`,
  },
  {
    title: 'Rent vs. Buy in a High-Rate Housing Market: Running the Unvarnished Numbers',
    slug: 'rent-vs-buy-math-unrecoverable-costs-housing',
    excerpt:
      'Renting is not "throwing money away" when mortgage interest, property taxes, maintenance, and opportunity cost exceed local rent prices.',
    categorySlugs: ['real-estate', 'budgeting-saving'],
    imageIndex: 0,
    daysAgo: 7,
    metaKeywords: ['RealEstate', 'RentVsBuy', 'Mortgage', 'HomeBuying'],
    content: `<h2>The myth of "throwing money away on rent"</h2>
<p>Every homeowner knows that a monthly mortgage payment is far from the true cost of owning a home. To compare renting and buying fairly, you must compare <strong>Total Unrecoverable Costs</strong> on both sides.</p>
<ul>
<li><strong>Unrecoverable cost of renting:</strong> Monthly rent + renter's insurance.</li>
<li><strong>Unrecoverable cost of owning:</strong> Mortgage interest (which makes up ~80%+ of payments in the first 7 years), property taxes, homeowner's insurance, HOA dues, maintenance (1%–2% of home value per year), and the opportunity cost of your down payment + closing costs.</li>
</ul>
<blockquote><p>Rent is the maximum you will pay each month for housing; a mortgage is the minimum you will ever pay.</p></blockquote>
<h2>When buying wins — and when renting + investing wins</h2>
<p>Buying is a powerful wealth builder when you plan to stay in the same home for at least 7 to 10 years and the price-to-rent ratio is reasonable. If renting a comparable home costs $1,200/month less than the all-in cost of owning, only disciplined renters who <strong>automatically invest that $1,200 monthly difference</strong> into index funds come out ahead.</p>`,
  },
  {
    title: 'Defeating Lifestyle Creep: How to Enjoy Your Raises Without Delaying Freedom',
    slug: 'defeating-lifestyle-creep-save-half-your-raise-rule',
    excerpt:
      'Why earning $150,000 can still feel paycheck-to-paycheck — and how the "50% Raise Rule" lets you upgrade your life today while accelerating retirement.',
    categorySlugs: ['income-career', 'financial-psychology'],
    imageIndex: 2,
    daysAgo: 8,
    metaKeywords: ['LifestyleCreep', 'SalaryIncrease', 'WealthMindset', 'SavingRate'],
    content: `<h2>The hedonic treadmill of rising income</h2>
<p>When promotions, bonuses, or job hops increase your income by $15,000 a year, the default human reaction is to quietly absorb that surplus into a nicer apartment, a newer car payment, and upgraded travel. Within six months, the luxury becomes your new baseline obligation — and your savings rate hasn't moved an inch.</p>
<h2>The 50/50 Raise Rule</h2>
<p>Deprivation backfires, so don't force yourself to live like a broke college student forever. Instead, pre-commit to splitting every future raise, bonus, or RSU vest down the middle:</p>
<ul>
<li><strong>50% goes to Future You:</strong> Immediately route half of the net pay increase into your automated 401(k), HSA, or brokerage index fund contribution before your first bigger paycheck arrives.</li>
<li><strong>50% goes to Present You:</strong> Spend the other half guilt-free on things that genuinely move the needle on your daily happiness — convenience, health, or memorable experiences.</li>
</ul>`,
  },
];

function storageRoot(): string {
  const configured = process.env.STORAGE_PATH ?? '../../storage';
  return isAbsolute(configured)
    ? configured
    : resolve(process.cwd(), configured);
}

function publicBase(): string {
  if (process.env.STORAGE_PUBLIC_URL) {
    return process.env.STORAGE_PUBLIC_URL.replace(/\/$/, '');
  }
  const port = process.env.PORT ?? '3001';
  return `http://localhost:${port}/uploads`;
}

async function seedCategories(): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  for (const category of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description,
      },
      create: category,
    });
    map.set(category.slug, row.id);
  }
  console.log(`Seeded ${CATEGORIES.length} personal finance categories`);
  return map;
}

async function seedSuperAdmin(): Promise<string> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? 'Clara Vance, CFP';

  if (!email || !password) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the Super Admin',
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.name !== name) {
      await prisma.user.update({ where: { id: existing.id }, data: { name } });
    }
    console.log(`Super Admin already exists: ${email}`);
    return existing.id;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, passwordHash, name, role: UserRole.SUPER_ADMIN },
  });
  console.log(`Created Super Admin: ${email}`);
  return user.id;
}

async function seedSiteSettings(): Promise<void> {
  const payload = {
    ...DEFAULT_SITE_SETTINGS,
    trendingTags: [...DEFAULT_SITE_SETTINGS.trendingTags],
    socialLinks: [...DEFAULT_SITE_SETTINGS.socialLinks],
  };
  await prisma.siteSettings.upsert({
    where: { key: 'default' },
    update: {
      siteName: payload.siteName,
      tagline: payload.tagline,
      newsletterTitle: payload.newsletterTitle,
      newsletterBlurb: payload.newsletterBlurb,
      trendingTags: payload.trendingTags,
      partnerTitle: payload.partnerTitle,
      partnerBody: payload.partnerBody,
      partnerCta: payload.partnerCta,
      footerBlurb: payload.footerBlurb,
    },
    create: payload,
  });
  console.log('Seeded site settings (WealthCompass personal finance defaults)');
}

async function seedDemoImages(uploaderId: string): Promise<string[]> {
  const existingAssets = await prisma.mediaAsset.findMany({
    where: { originalFilename: { startsWith: 'demo-hero-' } },
    orderBy: { originalFilename: 'asc' },
  });

  if (existingAssets.length >= 6) {
    await refreshDemoImages();
    return existingAssets.map((a) => a.id);
  }

  const root = storageRoot();
  const base = publicBase();
  const ids: string[] = [];
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');

  for (let i = 0; i < 6; i += 1) {
    const filename = `demo-hero-${i + 1}.png`;
    const png = createDemoPng(i);
    const storageKey = `images/${year}/${month}/${randomUUID()}.png`;
    const absolute = join(root, storageKey);
    await mkdir(dirname(absolute), { recursive: true });
    await writeFile(absolute, png);

    const asset = await prisma.mediaAsset.create({
      data: {
        originalFilename: filename,
        storageKey,
        mimeType: 'image/png',
        sizeBytes: png.length,
        url: `${base}/${storageKey.replace(/\\/g, '/')}`,
        uploadedById: uploaderId,
      },
    });
    ids.push(asset.id);
  }

  console.log(`Seeded ${ids.length} demo media assets under ${root}`);
  return ids;
}

/** Replace tiny placeholder PNGs with real hero-sized gradients (idempotent). */
async function refreshDemoImages(): Promise<void> {
  const root = storageRoot();
  const base = publicBase();
  const assets = await prisma.mediaAsset.findMany({
    where: { originalFilename: { startsWith: 'demo-hero-' } },
    orderBy: { originalFilename: 'asc' },
  });

  if (assets.length === 0) {
    return;
  }

  for (const asset of assets) {
    const match = /demo-hero-(\d+)\.png$/.exec(asset.originalFilename);
    const index = match ? Number(match[1]) - 1 : 0;
    const png = createDemoPng(index);
    const absolute = join(root, asset.storageKey);
    await mkdir(dirname(absolute), { recursive: true });
    await writeFile(absolute, png);
    const expectedUrl = `${base}/${asset.storageKey.replace(/\\/g, '/')}`;
    if (asset.sizeBytes !== png.length || asset.url !== expectedUrl) {
      await prisma.mediaAsset.update({
        where: { id: asset.id },
        data: { sizeBytes: png.length, url: expectedUrl },
      });
    }
  }

  console.log(`Refreshed ${assets.length} demo hero images (${DEMO_IMAGE_WIDTH}x${DEMO_IMAGE_HEIGHT})`);
}

const LEGACY_TECH_POST_SLUGS = [
  'evolution-of-distributed-consensus',
  'physics-of-distributed-consensus-raft',
  'progressive-delivery-safer-releases',
  'hardware-observability-for-engineers',
  'practical-mlops-without-the-hype',
  'gadgets-that-respect-attention',
  'interface-contracts-platform-product',
  'kubernetes-networking-for-app-teams',
];

const LEGACY_TECH_CATEGORY_SLUGS = [
  'architecture',
  'systems',
  'engineering',
  'devops',
  'software',
  'hardware',
  'ai',
  'gadgets',
];

async function cleanupLegacyTechContent(): Promise<void> {
  const deletedPosts = await prisma.blogPost.deleteMany({
    where: { slug: { in: LEGACY_TECH_POST_SLUGS } },
  });
  const deletedCategories = await prisma.category.deleteMany({
    where: { slug: { in: LEGACY_TECH_CATEGORY_SLUGS } },
  });
  if (deletedPosts.count > 0 || deletedCategories.count > 0) {
    console.log(
      `Removed ${deletedPosts.count} legacy tech posts and ${deletedCategories.count} legacy tech categories`,
    );
  }
}

async function seedDemoPosts(
  authorId: string,
  categoryIds: Map<string, string>,
  imageIds: string[],
): Promise<void> {
  let created = 0;

  for (const post of DEMO_POSTS) {
    const existing = await prisma.blogPost.findUnique({
      where: { slug: post.slug },
    });
    if (existing) {
      continue;
    }

    const publishedAt = new Date();
    publishedAt.setUTCDate(publishedAt.getUTCDate() - post.daysAgo);
    publishedAt.setUTCHours(9 + (post.daysAgo % 5), 23, 0, 0);

    const categoryConnect = post.categorySlugs
      .map((slug) => categoryIds.get(slug))
      .filter((id): id is string => Boolean(id));

    await prisma.blogPost.create({
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        status: PostStatus.PUBLISHED,
        source: PostSource.MANUAL,
        authorId,
        featuredImageId: imageIds[post.imageIndex % imageIds.length],
        publishedAt,
        metaTitle: post.title,
        metaDescription: post.excerpt.slice(0, 500),
        metaKeywords: post.metaKeywords,
        categories: {
          create: categoryConnect.map((categoryId) => ({ categoryId })),
        },
      },
    });
    created += 1;
  }

  console.log(`Seeded ${created} personal finance demo posts (${DEMO_POSTS.length} defined)`);
}

async function main(): Promise<void> {
  await cleanupLegacyTechContent();
  const categoryIds = await seedCategories();
  const adminId = await seedSuperAdmin();
  await seedSiteSettings();

  const imageIds = await seedDemoImages(adminId);
  await seedDemoPosts(adminId, categoryIds, imageIds);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
