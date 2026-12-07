# WalletBriefly editorial automation

WalletBriefly uses n8n to research and draft U.S. personal finance articles, deliver them to both reviewers, and collect image replies. The Contabo API stores drafts privately in PostgreSQL and publishes approved articles. Reviewers use the Vercel admin portal to check every revision and select the publication slot. Published articles use the public blog, categories, and sitemap already served by the site.

Use the [article covers knowledge base](../KNOWLEDGE_BASE.md#article-images-and-ai-agent-handoff) to prepare an image, replace a published cover, or hand the workflow to a different drafting agent.

## Schedule and editorial review

| Asia/Colombo | UTC | Action |
| --- | --- | --- |
| 05:00 | 23:30 on the previous UTC day | Generate a draft for the morning review window. |
| 08:00 | 02:30 | Publish up to one approved article. |
| 17:00 | 11:30 | Generate a draft for the evening review window. |
| 20:00 | 14:30 | Publish up to one approved article. |

The draft workflow uses current web search results and compares candidate topics against the site's published and staged articles. Search Console data can contribute existing queries once connected. A draft includes a title, slug, excerpt, SEO title and description, an existing category, and at least two vetted HTTPS sources. Check that every substantive claim matches the source, that numbers have an as-of date and a jurisdiction, and that the introduction answers the reader's question. Edit the draft in [Editorial Queue](https://www.walletbriefly.com/admin/editorial) when needed.

Delivery and attachment collection both run every five minutes. Each recipient receives a separate preview thread for the current revision. To supply a cover image, reply directly to the original review message from the receiving address with one JPEG, PNG, or WebP attachment up to 5 MiB. The connected sender can also receive a review copy. For that copy, Gmail must identify the reply as sent from the connected mailbox, and the reply must reference the original message in the recorded thread. The API checks the thread and sender, creates a new revision with a private image preview, and sends the revision back through both deliveries. The accepted image becomes the cover and social preview when the article publishes. Use the latest review email for any further reply. Staff approve in Editorial Queue.

Once the current revision has reached both recipients, an authorized reviewer can approve it for an open future slot. Changes clear existing approval. Missing approval leaves the slot empty. The API can recover a due publication within ten minutes. After that window, choose a future slot in the queue for the missed draft.

## Deploy the API and admin queue

1. Back up the existing database and uploads before deploying the API update. Use isolated staging infrastructure and test reviewers for the first end-to-end run. [Backup and restore](./backup-and-restore.md)
2. Add an independent random `EDITORIAL_WORKFLOW_KEY` to the Contabo `deploy/.env`. Generate it with `openssl rand -hex 32`. Set `EDITORIAL_REVIEWERS` to both reviewer addresses separated by commas. Give both addresses active staff accounts. Keep `EDITORIAL_PUBLISH_ENABLED=false` for setup. [Contabo environment template](../../deploy/.env.contabo.example)
3. Release the API on Contabo and the updated admin to Vercel. The API applies the database migration on startup. [WalletBriefly deployment](./vercel-contabo.md)

From `/opt/autoblog` on Contabo, rebuild the API and check that the shared Nginx host blocks the private editorial route. Use the production environment file already on the server.

```sh
dc() { docker compose -f deploy/docker-compose.contabo.yml -f deploy/docker-compose.contabo.nginx.yml --env-file deploy/.env "$@"; }
dc config --quiet
dc up -d --build --wait api
curl -fsS https://api.walletbriefly.com/api/v1/health
curl -sS -o /dev/null -w '%{http_code}\n' https://api.walletbriefly.com/api/v1/internal/editorial/pending-deliveries
```

Expect a healthy database and HTTP 404 on the internal route at the public hostname. n8n calls the API directly on the private Docker network. Keep workflow secrets on Contabo and in n8n credentials.

## Connect n8n

The [n8n Compose file](../../deploy/docker-compose.n8n.yml) joins the existing `autoblog_internal` Docker network and binds the editor to `127.0.0.1:5678` on Contabo. The WalletBriefly instance runs from `/opt/walletbriefly-n8n`, with the Compose file and the `n8n/` workflow export directory side by side. Keep the `n8n_data` volume when rebuilding because it holds the workflow database and credential encryption settings.

From Windows, open an SSH tunnel before visiting the n8n editor. Keep the tunnel running while signing in and connecting provider credentials.

```powershell
ssh -o ExitOnForwardFailure=yes -N -L 127.0.0.1:5678:127.0.0.1:5678 root@84.247.138.71
```

Open the [private n8n editor](http://localhost:5678) and complete the instance owner form if it appears. On Contabo, the three workflows and their internal API credential are already installed. On a fresh instance, import [Editorial Drafts](../../deploy/n8n/editorial-drafts.json), [Editorial Review](../../deploy/n8n/editorial-review.json), and [Editorial Images](../../deploy/n8n/editorial-images.json) from the workflow menu and keep them unpublished during setup. The workflow exports use `http://api:3001/api/v1` for site data and `/api/v1/internal/editorial` for private requests. [n8n workflow import](https://docs.n8n.io/build/manage-workflows/export-and-import.md)

| Credential | Where to configure it |
| --- | --- |
| Internal Header Auth | Use `X-Editorial-Key` as the header name and the API's `EDITORIAL_WORKFLOW_KEY` as its value. Select it on the private WalletBriefly API requests. |
| OpenAI Header Auth | Use `Authorization` and `Bearer <key>` on the OpenAI request in Editorial Drafts. The request uses `gpt-5-mini` and web search. |
| Gmail OAuth2 | Authorize the chosen sending mailbox with Gmail send and read access. The mailbox may also be a reviewer. Select the same credential on Gmail requests in Editorial Review and Editorial Images. |
| Google OAuth2 | Optional. Give the authorized account access to `sc-domain:walletbriefly.com` and use the `https://www.googleapis.com/auth/webmasters.readonly` scope. Connect it and enable **Optional Search Console Queries** in Editorial Drafts. The node reads finalized U.S. Google web search data over 28 days. |

For Google, enable the Gmail API and, if used, the Search Console API on the associated Cloud project. Register the exact OAuth redirect URL displayed in n8n. With the SSH tunnel it is `http://localhost:5678/rest/oauth2-credential/callback`. Authorize the chosen sending mailbox through the browser that has the tunnel open. `gmail.send` plus `gmail.readonly` covers sending and reading, and `gmail.modify` also grants both capabilities. [Gmail OAuth scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) · [Search Console authorization](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing) · [n8n Google OAuth setup](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service)

The WalletBriefly Google OAuth app was in External Testing when the Gmail credential was connected. Its Gmail authorization can expire after seven days. If n8n reports an invalid refresh token, reconnect the sender account in the Gmail credential. [n8n Google OAuth setup](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/)

Keep workflow access limited to staff who operate the mailbox and API. Execution data can contain unpublished drafts, email content, and attachments. The exports disable saving successful, failed, and manual executions. For troubleshooting, watch a manual run or temporarily enable failure retention, then restore the default. [n8n workflow settings](https://docs.n8n.io/build/manage-workflows/configure-workflow-settings.md)

## Check before activation

1. With publishing disabled, manually run Editorial Drafts and open the resulting private draft in Editorial Queue. Check the article, the verified sources, and SEO fields. Confirm the draft is absent from the public blog and sitemap.
2. Manually run Editorial Review and confirm one email arrives per reviewer with a working sign-in link. With one delivery missing in staging, verify approval is held until the current revision is delivered to both reviewers.
3. Reply with a small test image from one reviewer, run Editorial Images, and verify its private preview and revision change. Run Editorial Review again for the new revision. Check that replying with an image to an earlier preview leaves the current draft in place.
4. Approve a reviewed staging article for a future slot. Enable the staging publisher and verify one article goes public at that slot. Open the public article and verify its canonical URL, metadata, cover image, and sitemap entry. Check that attempts to assign the same slot to a second draft are rejected.
5. After the staging run succeeds, connect production credentials and reviewers. Publish the Editorial Review and Editorial Images workflows in n8n, then Editorial Drafts. Confirm the timezone is `Asia/Colombo` and the next runs are correct. Set `EDITORIAL_PUBLISH_ENABLED=true` in the production API environment and recreate the API with `dc up -d --wait api`. [n8n schedule trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger)

After the first scheduled production publication, check the article and `https://www.walletbriefly.com/sitemap.xml`. To check Google's discovery later, inspect that article's canonical URL in Search Console. Record the published article URL, observed publish time, and sitemap result for both slots.

## Pause and troubleshoot

| Symptom | Action |
| --- | --- |
| Late or missing draft | Check the last Editorial Drafts execution and OpenAI credential. Check that the site returns categories and that search found enough vetted sources. Retry with the manual trigger during the planned review window. |
| One reviewer did not receive the current draft | Check the queue's delivery status, the n8n execution, and the sender's Sent folder. The next run looks for a sent message with the same Message-ID before sending again. Keep one review workflow active and let an in-flight run finish before retrying manually to reduce duplicate emails. |
| Reply failed to attach | Confirm the sender replied directly from the receiving address to the newest review thread. Use a JPEG, PNG, or WebP attachment within 5 MiB. Review the Editorial Images execution for the API response. |
| Approved article is still private | Check the current revision, selected slot, both delivery records, the API flag, and the API service logs. If the slot missed the recovery window, approve for a future open slot. |
| Stop automated publication | Set `EDITORIAL_PUBLISH_ENABLED=false` and recreate the API. Pause the n8n workflows if generation and review emails should also stop. |
