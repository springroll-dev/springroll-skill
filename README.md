# SpringRoll for ChatGPT, Claude Code and Codex

Deploy from your coding agent and get a live link in the same conversation. [Connect your agent](https://springroll.dev/?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=assistant#deploy) and open your project. For a team app, connect the team workspace before sending any source.

> Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.

Enable **Deploy when I ask** while connecting. Eligible deployments start immediately. Ask for a plan first whenever you want a review. SpringRoll runs the build. Your agent follows it to READY and returns the checked link. Leave any independent approval to the assigned reviewer.

As the owner of a live team app, continue in that conversation.

> Let a colleague use this app.

Give their work email and review the app, team, recipient and **Can use** permission. With permission to confirm in chat, confirm the exact proposal there or cancel it. New live access goes to an independent reviewer. Ask the agent to check your colleague’s access after review.

For changes, choose **Can edit app** and invite the editor to a specific private branch. Save a version and compare it while the team uses the live release. Publish through the workspace release process. The App Portal link stays the same. SpringRoll Connect handles access to company data separately.

## Get a team link from Codex

1. [Connect Codex to a team workspace](https://springroll.dev/docs/codex-mcp-servers?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=codex_setup). New here? Choose **Create a free account**, open the email link and select your workspace. Check the connected workspace in chat before sending source.
2. Open your working copy. Ask Codex to show the folder and one change you can verify. Ask “Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.” At READY, check the workspace, environment and version, then open the link in chat. [Check that Codex deployed the right copy](https://springroll.dev/blog/deploy-openai-codex-app?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=codex_release#bind-the-deployment-to-the-change).
3. Try the Production link with an approved colleague. For a concrete example, [see who could read a $1,200 purchase request](https://springroll.dev/blog/purchase-approval-app?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=purchase_test). Someone who can open the app may still be unable to read the order.

## Deploy the project open in Cursor

Use the [Cursor setup guide](https://springroll.dev/docs/cursor-mcp-servers?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=cursor_setup) to connect directly. If you are testing the Cursor plugin from this repository, it already includes the remote server in `mcp.json`. Use one connection. Sign in and ask Cursor which workspace it can see before sending source.

Open your own project and ask “Deploy this project with SpringRoll.” Check that Cursor can read the intended folder. When SpringRoll reports READY, check the workspace, environment and version on the receipt. Open the link in chat and verify a change you recognize. For team use, start in the team workspace and follow the sharing steps above. Guest projects stay in their guest workspace.

## Create an app without writing code

Start with a task someone on your team repeats. Tell Codex who needs the app, what they should see and what happens next. Ask it to build a version with fictional data. Try the result together and describe the changes you want in plain language.

Explore [apps you can create for sales operations](https://springroll.dev/platform/sales-ops?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=sales_ops) or [browse ideas by industry](https://springroll.dev/platform/industries?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=industry_ideas). Sign up to deploy your own project from your coding agent or choose a sample to set up in your team workspace. Once it’s live, use **Can use** to share the App Portal link with a colleague.

## Check the deployment with a colleague

Use the [two-account deployment exercise](https://springroll.dev/blog/test-a-coding-agent-deployment?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=review_exercise) to check access and reopen the same link after a release. [Estimate deployment costs](https://springroll.dev/blog/app-deployment-cost-calculator?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=cost_estimate) before moving a team app.

Follow the [weekly deployment digest](https://springroll.dev/blog/weekly.xml) in an Atom reader. It groups new engineering guides and platform comparisons by publication week.

## Choose your workspace

If your client asks for OAuth scopes, use `springroll:read` for lookup and status and `springroll:deploy` for deployment. Sharing in chat also uses `springroll:write` for the proposal and `springroll:confirm` for submission after your approval. Only administrators who manage members need `springroll:admin` to send a new workspace invitation. Other owners can request an invitation. Sharing with existing members or groups requires no admin scope.

The local Codex and Claude Code plugins require Node 24. Their stdio bridge starts in a private guest workspace and offers `localProject` for the open folder. A new guest on the packaged defaults reviews a proposal before deployment. For a team app, ask “Connect my team workspace” before sending source. Check the workspace and grant **Deploy when I ask** during sign-in if you want eligible builds to start on request.

Use the plain-language request in any connected client. The shortcut `/springroll deploy` requires the SpringRoll skill. If the client lacks access to your folder, use the local plugin or supply a supported repository and exact pushed revision. Verify the intended app before updating it.

When you have edits ready in the same folder, ask “Deploy this project with SpringRoll. If SpringRoll isn’t connected, follow https://springroll.dev/platform/deploy.md to help me set it up. Return the live link here.” The local helper remembers which app you deployed on this connection. If you move the project or reconnect, identify the existing app before updating it.

After a guest deployment, ask “Open my app.” SpringRoll opens a private launch in your local browser. To keep your work, ask “Save my apps to my email” and verify the address privately. The plugin remembers your team connection. Ask to return to the original workspace at any time. Switching keeps apps and ownership in place.

## Install in Codex

Install the SpringRoll local plugin in Codex or use the included helper from this checkout.

```sh
codex mcp add springroll -- node /absolute/path/to/springroll-skill/packages/guest-agent/bin.mjs mcp --client codex --allow-automatic-deploy
```

The flag lets a new guest profile start eligible builds on request, including direct Production releases. Omit it to require review. Existing profiles retain their original permission. Restart in your app’s folder. The local plugin can upload a selected directory directly, including edits you have yet to commit. Review files for secrets and add exclusions to `.springrollignore` before asking to deploy. [Local project and account details](https://github.com/springroll-dev/springroll-skill/blob/main/packages/guest-agent/README.md)

## Install in Claude Code

Run these commands in your terminal. Each person connects their own SpringRoll workspace.

```sh
claude plugin marketplace add springroll-dev/springroll-skill
claude plugin install springroll@springroll-dev
claude plugin list
```

Start a new Claude Code session. Check for `springroll@springroll-dev` in the plugin list and `/springroll:springroll` in the session. The plugin includes the local helper.

> Which SpringRoll workspace is connected? Show my role and the apps I can open.

An empty App Portal can be a successful connection. Check the workspace name, then ask a teammate to share an app or prepare your first deployment. For an existing project, ask “What happened to the last deployment in Development? Give me the next step and the SpringRoll link.”

## Update or reconnect

```sh
claude plugin marketplace update springroll-dev
claude plugin update springroll@springroll-dev
claude plugin list
```

Start a fresh session to load the update. Check the workspace name before deploying. If you previously connected through a browser, ask to reconnect that workspace. Select the original account during consent. Keep any previous guest profile until you verify which apps it owns. A workspace owner can change your role.

## Connect in ChatGPT

The hosted SpringRoll plugin bundles `https://springroll.dev/api/mcp` and browser OAuth. Choose the workspace that owns the project, then ask which workspace and permissions are active. Provide a supported project attachment through ChatGPT or use an exact pushed revision. If an attachment expires, attach it again. A hosted connection cannot read a folder on your computer.

## Connect in Claude chat

In Customize → Connectors, add a custom web connector named **SpringRoll** with the URL below. After Claude checks the URL, select **Sign in when needed** and **Use Claude’s published identity**. Choose **Add** and complete SpringRoll consent. In an organization, an owner may first need to enable it. Connect as yourself, enable SpringRoll in the conversation and try the workspace question above. The connector updates on the server. Reconnect when permissions change. [Claude setup and troubleshooting](https://springroll.dev/docs/claude-custom-connector)

```text
https://springroll.dev/api/mcp
```

For Claude web or Desktop, use an exact pushed revision or project files available as text in the conversation. The remote connector has no local folder helper. For uncommitted changes, use the Claude Code plugin in your project.

## Check a deployment or recover an interrupted request

ChatGPT, Claude and Codex use the same endpoint. For missing permission, reconnect to the same workspace, check `springroll_context` and resume the original read. For an interrupted change, find its original receipt with `springroll_resume`. Check `springroll_status` first with the operation ID, then with the deployment ID. A completed request can still be building. At READY, check the workspace, environment, version and launch access before opening the returned link. A Development preview stays separate from the team’s Production release. Governance approvals go to the designated human reviewer.

## Deploy from a browser

If you already have a ZIP, [open a guest workspace](https://springroll.dev/signin/guest?source=zip&utm_source=github&utm_medium=referral&utm_campaign=springroll_skill&utm_content=guest_zip) and upload the project without an email address. Keep this browser profile until you verify an email for recovery.

## Request data or use a shared action

> Show the fields available to my order tracker in UAT and prepare a request for any missing order totals.

The member confirms submission of the request. A different authorized reviewer decides access. Check the current grant before using it. A wider field request pauses existing access during review.

> Show the approved actions for our shared spreadsheet. Read order 42, then prepare a change to its delivery status for my review.

Choose a published action and review the target record and changes. Before an update, read the single record by ID and use that version to prepare the change. Keep the returned operation ID if a provider response is interrupted.

Each permission is optional. Reconnect with the permissions you intend to use. Saved connections keep their existing scope.

| Permission | Capability |
| --- | --- |
| `springroll:read` | Discover available data products, managed app connections and current app permissions. |
| `springroll:deploy` | Propose deployments and release changes. |
| `springroll:deploy:automatic` | Start eligible deployments on request. Requires deploy permission and explicit opt-in. |
| `springroll:write` | Prepare record changes, shares and collaboration requests. |
| `springroll:admin` | Inspect workspace settings and propose administrative changes your role permits. |
| `springroll:connect` | Prepare and submit independently reviewed app requests, including requests in a deployment manifest. |
| `springroll:connector:read` | Discover shared actions and read approved fields. |
| `springroll:connector:write` | Propose creating a record. Updating a record also requires `springroll:connector:read`. Both changes require confirmation. |
| `springroll:confirm` | Submit an explicitly approved proposal from its original connection. Browser confirmation is also available. |

## Codex and standalone skills

```sh
npx skills add springroll-dev/springroll-skill --skill springroll
```

The standalone skill provides guidance. A single SpringRoll connection supplies the tools. If you already installed the plugin, skip manual setup. For hosted access without a local helper, use browser OAuth.

```sh
codex mcp add springroll --url https://springroll.dev/api/mcp
codex mcp login springroll
```

Review the permissions in your browser. Start a new Codex session in your project and use the request above. [Client setup and recovery](https://springroll.dev/docs/api#mcp-setup)

The packaged skill includes an SDK and editable Next.js, Node, Docker, Redis and Cloudflare D1 templates. [App-record reference](skills/springroll/references/app-records.md)

SpringRoll generates this repository from the application release workflow. [Claude reviewer guide](https://github.com/springroll-dev/springroll-skill/blob/main/CLAUDE-REVIEW.md) · [Support](https://springroll.dev/contact) · [Privacy](https://springroll.dev/privacy) · [Terms](https://springroll.dev/terms)
