# Hibi Japanese

Translate short English prompts into Japanese. Choose A1 or A2 and pick a situation, including Workplace, or follow the learning path. Each exercise links to a Japan Foundation Irodori lesson. GPT gives English feedback, a grammar example, and a natural Japanese reference translation.

Practice shuffles prepared prompts across grammar patterns. Prompts you see or skip count toward the current rotation on this device. Due reviews can come up between regular exercises and use the least recently shown prompts for the pattern. Use **Generate a variation** for an extra GPT exercise tied to the current objective.

Three correct first submissions in different situations master a pattern. Valid alternative grammar earns acceptance and leaves the pattern available for further practice. Reviews start the next day. Drafts, progress, and recent attempts are stored in the browser on the current device.

## Local development

Requires Node.js 22 or newer. No package installation is needed.

1. Copy `.env.example` to `.env` and set your own `OPENAI_API_KEY` for live feedback and variations. Keep the key on the server.
2. Run `npm run dev` and open http://127.0.0.1:4173.
3. Run `npm test` to check progression, the tutor request contract, and the deployed Worker's access rules.

The prepared exercises and interface can be explored without a key. The feedback endpoint reports that GPT is awaiting a connection and the draft remains available. The API key is never included in the browser assets. You can override the default model with `OPENAI_MODEL`.

## Deploy privately to Cloudflare Workers

The Worker uses the production `workers.dev` URL. Cloudflare Access verifies each visitor, and the Worker checks the verified email against the invite list. Local development uses a separate loopback entry point.

1. Run `npx wrangler login` and `npx wrangler deploy` from this directory. Wrangler builds the app automatically. For an existing deployment, the previous `HIBI_ALLOWED_EMAIL` secret continues to work until you set the new list.
2. Run `npx wrangler secret put HIBI_ALLOWED_EMAILS` and enter the approved addresses as one comma-separated line, including your own. If the Worker is new, also set `OPENAI_API_KEY` with `npx wrangler secret put OPENAI_API_KEY`. Enter both values at the command prompts. [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
3. In **Workers & Pages → hibi-japanese-practice → Access**, protect **All traffic**. In the existing or resulting Zero Trust application, configure an **Allow** policy using **Include → Emails** with the same exact addresses. Keep **One-time PIN** available during the transition. [Worker Access setup](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#protect-one-worker) · [One-time PIN setup](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)

### Enable Sign in with Google

1. In Google Cloud, create a Web application OAuth client with an **External** audience. Use your Cloudflare Access team domain for its authorized origin and append `/cdn-cgi/access/callback` for its authorized redirect URI. Follow the provider guide to enter the client ID and secret directly in **Zero Trust → Integrations → Identity providers → Google**. [Google provider setup](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/)
2. Use **Test** next to the Google provider. Then open the Hibi Access application and select both **Google** and **One-time PIN** as login methods. [Application policy options](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#policy-options)
3. In a private browser window, verify that an approved Google account can sign in and submit a translation and an unlisted account is denied. Check the installed app on your phone and verify the PIN still works. [Google connection test](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/#test-your-connection)

Prepared exercises can reopen offline after the first signed-in visit. GPT submissions and variations require a connection and an active Cloudflare Access session. If a session expires during practice, use **Sign in again** and resubmit your saved draft.
