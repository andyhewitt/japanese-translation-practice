# Hibi Japanese

Translate short English prompts into Japanese. Choose A1 or A2 and pick a situation, including Workplace, or follow the learning path. Each exercise links to a Japan Foundation Irodori lesson. GPT gives English feedback, a grammar example, and a natural Japanese reference translation.

Practice shuffles prepared prompts across grammar patterns. Prompts you see or skip count toward the current rotation on this device. Due reviews can come up between regular exercises and use the least recently shown prompts for the pattern. Use **Generate a variation** for an extra GPT exercise tied to the current objective.

The A1 and A2 pool includes 170 original practice prompts. **Any situation** includes home and housing, community events, classes and study, and getting around town, alongside the existing situations. Practice includes borrowing supplies, asking about a course, giving a work estimate, and explaining who gave you a gift. The prompts follow the Japan Foundation’s [Starter Can-do objectives](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_candocheck.pdf) and [Elementary 1 Can-do objectives](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_candocheck.pdf).

Opening Practice again starts a fresh question when your previous answer is blank or already checked. An unfinished translation reopens with its question.

In **Free practice**, write your own Japanese sentence to get a verdict, a brief English explanation, and a natural Japanese version. Your draft and its latest feedback are saved in the browser.

Furigana appears above kanji in grammar hints and in new feedback, including reference translations and the Japanese examples. New attempts keep their readings in **Progress**.

**Business dialogues** adds 90 English–Japanese practice pairs from the Business Scene Dialogue corpus, © 2020 The University of Tokyo. This noncommercial selection preserves the paired sentences and shortens scenario titles for display. It draws from the published development and evaluation splits and retains the source split, scenario ID, and turn number for each pair. These dialogues have no assigned CEFR level or curriculum mastery credit. [Pinned BSD source](https://github.com/tsuruoka-lab/BSD/tree/050fd4241da458377c1ce26b2c31b0af0a20e444) · [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) · [Rikters et al. (2019), Designing the Business Conversation Corpus](https://aclanthology.org/D19-5204/)

Three correct first submissions in different situations master a pattern. Valid alternative grammar earns acceptance and leaves the pattern available for further practice. Reviews start the next day. Drafts, progress, and recent attempts are stored in the browser on the current device.

## Local development

Requires Node.js 22 or newer. No package installation is needed.

1. Copy `.env.example` to `.env` and set your own `OPENAI_API_KEY` for live feedback and variations. Keep the key on the server.
2. Run `npm run dev` and open http://127.0.0.1:4173.
3. Run `npm test` to check progression, the tutor request contract, and the deployed Worker's access rules.

The prepared exercises and interface can be explored without a key. The feedback endpoint reports that GPT is awaiting a connection and the draft remains available. The API key is never included in the browser assets. The tutor uses GPT-6 Luna by default. Set `OPENAI_MODEL` to override it.

## Deploy privately to Cloudflare Workers

### Register a subdomain and deploy

Run these commands from the Hibi project directory.

```sh
npx wrangler login
npx wrangler deploy
```

If Wrangler asks you to register a `workers.dev` subdomain, accept and choose a name for your Cloudflare account. Hibi's configuration enables `workers.dev`, so its address will be `https://hibi-japanese-practice.<your-subdomain>.workers.dev`. Use the URL printed by Wrangler. Cloudflare Access controls who can open the app at that address. [Cloudflare workers.dev domains](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)

### Set the invite list

`HIBI_ALLOWED_EMAILS` is a production Worker secret containing the exact email addresses allowed to sign in to Hibi. Include the Gmail address you will use to sign in. One address works, and multiple addresses go on one line separated by commas, for example `you@example.com,friend@example.com`. The singular `HIBI_ALLOWED_EMAIL` is the old single-address setting. The Worker uses it as a fallback if the plural setting is absent.

After the Worker exists, run the following command and paste the addresses at Wrangler's prompt.

```sh
npx wrangler secret put HIBI_ALLOWED_EMAILS
```

You can enter the same secret in the dashboard under **Workers & Pages → hibi-japanese-practice → Settings → Variables and Secrets → Add → Secret**. Enter `HIBI_ALLOWED_EMAILS` as the name, paste the addresses as the value, and select **Deploy**. Set `OPENAI_API_KEY` as a second Worker secret for GPT feedback. The project's local `.env` is for the local dev server. [Cloudflare Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/)

### Protect the app with Cloudflare Access

In **Workers & Pages → hibi-japanese-practice → Access**, protect **All traffic**. In the existing or resulting Zero Trust application, configure an **Allow** policy using **Include → Emails** with the same exact addresses you entered in the Worker secret. Keep **One-time PIN** available while you test Google sign-in. [Worker Access setup](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#protect-one-worker) · [One-time PIN setup](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)

### Enable Sign in with Google

1. In Google Cloud, create a Web application OAuth client with an **External** audience. Use your Cloudflare Access team domain for its authorized origin and append `/cdn-cgi/access/callback` for its authorized redirect URI. Follow the provider guide to enter the client ID and secret directly in **Zero Trust → Integrations → Identity providers → Google**. [Google provider setup](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/)
2. Use **Test** next to the Google provider. Then open the Hibi Access application and select both **Google** and **One-time PIN** as login methods. [Application policy options](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#policy-options)
3. In a private browser window, verify that an approved Google account can sign in and submit a translation and an unlisted account is denied. Check the installed app on your phone and verify the PIN still works. [Google connection test](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/google/#test-your-connection)

Prepared exercises can reopen offline after the first signed-in visit. GPT submissions and variations require a connection and an active Cloudflare Access session. If a session expires during practice, use **Sign in again** and resubmit your saved draft.
