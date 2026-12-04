# WalletBriefly SEO and Security Audit

December 4, 2026 · [Live site](https://www.walletbriefly.com/)

## Findings and priorities

| Priority | Finding | Action |
| --- | --- | --- |
| High | The local production lockfile includes dependencies with critical advisories. | Upgrade and retest Next.js and the affected API dependency paths before the next release. |
| High | Google successfully processed the sitemap and found 21 URLs. Current indexed counts and exclusion reasons require Search Console access. | Inspect the homepage and two priority articles under the verified property. Record Google’s selected URLs and any exclusion reasons. |
| Medium | Page 2 declares the first listing page as its preferred URL. Pages outside the listing return an empty 200 response. The sitemap timestamps all eight articles by publication date. | Release the on-page fixes in this working tree, then verify the rendered URLs, status codes, and XML on production. |
| Medium | All eight articles share the “Supe Admin” byline and have no links or citations in the article bodies. | Improve the debt payoff and emergency fund guides with real author names, worked examples, citations, and links to related guides. |
| Medium | The browser can read the admin session token and logging out leaves it valid server-side until expiry. | Use short-lived, revocable admin sessions and add role and ownership regression tests. |

## Indexing and on-page SEO

The [live sitemap](https://www.walletbriefly.com/sitemap.xml) lists eight articles, eight categories, the homepage, and four informational pages. All 21 returned HTTP 200, and all 23 unique same-site link destinations found in those pages loaded. The apex redirects to `www`, and the pages declare self-referencing canonical URLs, which name the preferred address for each page. The 21 pages had distinct titles and descriptions, a single main heading each, and no indexing prohibition. The articles emitted Article and BreadcrumbList structured data.

Release `6323520` shipped the on-page fixes below. Production checks confirmed the new homepage title and description, page 2’s preferred URL and H1, 404 responses for missing listings, and matching edit dates for all eight articles in the live sitemap.

| Check | Before release | Shipped fix |
| --- | --- | --- |
| [Second homepage page](https://www.walletbriefly.com/?page=2) | HTTP 200 with the first page as canonical and no H1 | A self-referencing canonical, distinct title, and an H1 |
| [Homepage page 3](https://www.walletbriefly.com/?page=3) and [Debt & Credit page 2](https://www.walletbriefly.com/category/debt-credit?page=2) | HTTP 200 with empty listings, which can be treated as soft 404s | Reject invalid page numbers and return a not-found response when a requested listing page does not exist |
| Article change dates | The sitemap uses the publication date for all eight articles even when the article reports a later edit date | Return the existing edit timestamp in the posts list and use it in the sitemap. Fall back to publication date with an older API. |
| Sitemap API requests | Seven articles per request, so this eight-post site needs two API list reads | Request up to 50 articles per call, the API’s existing maximum. Keep normal feed pagination. |

Confirm the production fixes with the [sitemap](https://www.walletbriefly.com/sitemap.xml), homepage page 2, a nonexistent listing page, and one newly edited article. In [Google Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Awalletbriefly.com), use URL Inspection on the homepage, [debt payoff guide](https://www.walletbriefly.com/blog/debt-avalanche-vs-snowball-payoff-strategy), and [emergency fund guide](https://www.walletbriefly.com/blog/tiered-emergency-fund-strategy-hysa-treasuries). Record discovery, last crawl, Google-selected preferred URL, and indexed status where Google provides them. Request indexing once for a priority page after a substantial update. Keep the existing sitemap submission. Google crawls on its own schedule, and a faster site only improves the conditions for crawling. [Google recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) · [Pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading) · [Sitemap date guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

### Page speed

Three normal HTTPS requests per URL from one client measured median time to first byte. The network location and Vercel cache state can change these results.

| URL | Median | Range |
| --- | ---: | ---: |
| Homepage | 0.78 s | 0.77–1.08 s |
| Debt guide | 0.93 s | 0.92–1.59 s |
| Budgeting & Saving category | 0.98 s | 0.93–1.72 s |
| Sitemap | 1.20 s | 0.84–1.23 s |

One synthetic mobile Lighthouse run per template measured how long the largest visible element took to render (LCP), how long scripts blocked the page (total blocking time), and how much the layout shifted (CLS).

| Page | Score | LCP | Total blocking time | CLS |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 92/100 | 2.0 s | 260 ms | 0 |
| Debt guide | 99/100 | 1.2 s | 60 ms | 0 |
| Budgeting & Saving category | 98/100 | 1.6 s | 70 ms | 0 |

The PageSpeed API returned a quota error, so real-user Core Web Vitals remain unverified. [Chrome’s lab and field data guide](https://developer.chrome.com/docs/crux/guides/pagespeed-insights)

Watch the article and category paths. Their pages read uncached content from Contabo at request time, and the slug middleware makes a separate redirect lookup. Profile those requests before adding caching. Keep article withdrawals immediate when designing invalidation.

### Editorial fixes

- Set the homepage SEO title to **WalletBriefly | Budgeting, Saving, and Debt Guides**. A suitable description is “Practical U.S. personal finance guides for building a budget, saving for emergencies, paying off debt, and getting started with investing.”
- Set a homepage social preview image in Site Settings. The homepage emits no Open Graph image, while the sampled debt guide uses its article image.
- Start with the [debt payoff comparison](https://www.walletbriefly.com/blog/debt-avalanche-vs-snowball-payoff-strategy). Compare the same debts under both methods, state assumptions, publish the math, and cite the [CFPB worksheet](https://www.consumerfinance.gov/documents/5782/cfpb_ymyg-toolkit_reducing-debt-worksheet.pdf).
- Update the [emergency fund guide](https://www.walletbriefly.com/blog/tiered-emergency-fund-strategy-hysa-treasuries) to distinguish insured bank deposits from money market funds. Add a worked savings target and link the related guides in the body. [CFPB emergency-fund guide](https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/) · [SEC explanation of cash products](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins/cash-sweep-programs-uninvested-cash-your-investment-accounts-investor-bulletin)
- Replace the generic byline with the actual author or reviewer and their bio. Provide a working publication contact and remove the placeholder partner link. [Google’s authorship and sourcing guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)

## Defensive security review

The review covered ordinary public HTTPS responses, application source, deployment configuration, and npm registry advisories. It did not assess private infrastructure, authenticated production workflows, or exploitability.

| Check | Result and next action |
| --- | --- |
| Dependency advisories | `npm audit --omit=dev` flagged 51 package entries, including three critical and 45 high. Counts can include inherited advisories. Prioritize the pinned Next.js 16.2.12 and Sharp 0.34.5 combination. Review the resolved Nest/Express upload, proxy, sanitizer, and editor dependencies, then rerun the audit. [Next.js maintainer advisory](https://github.com/vercel/next.js/security/advisories/GHSA-2464-fhr4-w9xw) · [Express security releases](https://expressjs.com/en/blog/2026-09-30-security-releases/) |
| HTTPS and transport | Confirmed HTTP-to-HTTPS redirects and HSTS on the frontend and API. Source configuration keeps PostgreSQL on the private Compose network without a published database port. |
| Frontend browser headers | Homepage and admin login responses omitted Content Security Policy, anti-framing protection, `X-Content-Type-Options`, and an explicit referrer policy in the sample. Start with basic headers and test a report-only policy against the editor, images, and any AdSense scripts before enforcing it. [Next.js CSP guide](https://nextjs.org/docs/app/guides/content-security-policy) |
| Authentication and authorization | Unauthenticated requests to admin posts, admin settings, and the current-user endpoint all returned 401. The API uses bcrypt, rate limiting, active-user checks, and Super Admin guards for settings and user management. Editor routes allow active staff to manage shared posts. Confirm that this matches the intended Blogger role. Admin JWTs live in browser storage and expire after 24 hours by default. Logout clears the browser token. Add server-side revocation and shorter sessions. |
| Uploads | The API checks declared MIME type and size. Validate file signatures against allowed formats before storage. [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) |

## Automatic posting status

**Automatic blog posting is not implemented in the current application.** The [admin editor](../../apps/web/src/components/admin/PostEditorForm.tsx) can save a draft and call the authenticated [manual publish endpoint](../../apps/api/src/blog-posts/blog-posts.controller.ts). The registered application modules and [production deployment](../../deploy/docker-compose.contabo.yml) have no AI generator, RSS ingester, job worker, or scheduled publisher. All eight public article URLs matched the demo seed. An independently configured external workflow could not be verified.

Start automation with drafts and sources, a real editorial approval step, and a scheduled job that can retry without duplicate posts. Test scheduled publication, its new article appearing in the sitemap, and unpublishing before enabling unattended releases.
