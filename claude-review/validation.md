# SpringRoll 1.2.0 validation

Recorded on 11 December 2026. Use the client capability matrix in the SpringRoll connector review guide for the installation method and limitations of each surface.

## Native Claude Code

| Journey | Observation |
| --- | --- |
| Prior public distribution | The generated repository at `681c6120d83ffbf07ed9b63df9aa3b5f8e67aa70` installed as a standalone skill. Claude Code's catalog installer reported a missing `.claude-plugin/marketplace.json`. |
| Fresh installation | Native Claude Code 2.1.341, a new configuration directory and a fresh working directory. Added the catalog from the extracted review ZIP and installed `springroll@springroll-dev`. The CLI reported version 1.2.0 enabled, one skill and one HTTP server. |
| OAuth and sign-out | The plugin server initially required authentication. The CLI initiated PKCE, the user-facing SpringRoll consent screen accepted a disposable personal workspace, and the native CLI reported **Connected** to `https://springroll.dev/api/mcp/chatgpt`. After `claude mcp logout plugin:springroll:springroll` the CLI reported **Needs authentication**. |
| Upgrade | Installed the actual 0.1.0 source plugin in an isolated local catalog, replaced its contents with the extracted review archive, updated the catalog, then updated the enabled plugin. The CLI reported an upgrade to 1.2.0. The earlier public repository shipped without a Claude catalog. |
| Conversation | A real Claude Code prompt reached Claude's account sign-in requirement. Workspace reads, governed writes and rendering in a Claude Code model conversation remain unverified. |

## Claude web

The authenticated M Intelligence dashboard showed zero existing submissions. The custom connector installer initially detected open access during public discovery. Selecting **Sign in when needed** and Claude’s published identity opened SpringRoll consent for a disposable personal workspace. On return, Claude reported **Connected**. Its directory form synced 42 tools, grouped into 27 read-only and 15 others. The form asked for a nested display title on all 42 and an API documentation reference on the release source tool. The release includes those metadata changes.

A signed-in Claude web conversation invoked SpringRoll and returned the guest workspace name, member role, zero launchable apps and the correct workspace-specific App Portal link. The model initially described delegated submission as self-approval. The connection context now says explicitly that approval belongs to the member. The server requires the original grant, a current proposal fingerprint and an explicit member approval declaration. Connector deployments skip automatic artwork generation. The portal retains its ordinary registration behavior.

Claude also returned a genuine deployment proposal and review link. The guest workspace used the direct-to-production workflow. The tester requested development only and left the proposal unconfirmed. Source deployment proposals now check an explicit environment against workspace policy. The old resource declared the product URL as a shared sandbox identity and Claude rejected the panel. The corrected resource lets Claude assign its sandbox and preserves ChatGPT's widget identity alias. [Claude sandbox rules](https://claude.com/docs/connectors/building/mcp-apps/troubleshooting) · [ChatGPT widget identity](https://developers.openai.com/plugins/build/chatgpt-ui)

In the same hosted guest workspace, the tester registered a private project called Claude Review Staging without deploying it. Claude found the project by name and prepared a suspension with its target, effect, reason, expiry and fingerprint. The tester confirmed via the authenticated SpringRoll review page. A follow-up Claude tool call returned a completed operation and a separate project read verified the lifecycle change from DEV to SUSPENDED. The earlier production proposal was never confirmed.

## SpringRoll and protocol clients

- MCP Inspector 2.13.0 discovered **42 hosted tools**. All 42 had titles and applicable read/write annotations. Strict evaluation reported **zero schema errors** and **68 portability warnings across 24 tools**. Of those, 44 concern nullable JSON Schema type arrays and 24 concern free-form values. Both representations are valid JSON Schema.
- The same Inspector invoked all 42 tools through the OAuth connection to disposable Northwind Industries. Twenty returned results and 22 returned a permission, input, configuration or lifecycle guard. These included a missing confirmation grant, an already-ready deployment, missing app-record configuration and unconnected enterprise providers. Successful upstream Notion and Salesforce writes were outside this run.
- A real Chromium browser signed into the seeded member, chose the Northwind workspace during OAuth and inspected genuine MCP responses for app discovery, deployment status and a proposed suspension. The three listing images use these responses rendered by SpringRoll's own panel in an MCP Apps host harness. No Claude conversation or customer data appears in the images.
- The two consent images show the same permission set and client registration type. In each case, choosing an existing account opened sign-in with the authorization request preserved as the return path.

## Maintainer reproduction

1. Use Node 24 and run `npm ci` and `npm run package:plugin`. The builder produces `dist/springroll-plugin`, a versioned Claude ZIP and the established ChatGPT ZIP from the same bytes. The generated `BUILD-RECEIPT.json` includes the installed file hashes.
2. Run `claude plugin validate --strict --profile directory dist/springroll-plugin/.claude-plugin/plugin.json` and `claude plugin validate --strict dist/springroll-plugin/.claude-plugin/marketplace.json`. For a fresh local installation, extract the ZIP, add its directory with `claude plugin marketplace add <extracted-directory>`, then install `springroll@springroll-dev`.
3. Against an isolated local Postgres cluster, set the E2E database URLs and a fixture-only `SPRINGROLL_DEMO_PASSWORD`. Run `npx tsx scripts/prepare-redesign-e2e.ts --local-only`. The demo workspace slug is `northwind`. With `E2E_LOCAL_RUNTIME=1`, run `npm run test:e2e -- --project=chatgpt-plugin --workers=1`. The browser suite exercises consent, scopes, exact confirmation, queues and account recovery. The provider is simulated.
4. Run `npx playwright test --config e2e/chatgpt-preview.config.ts` for host capability and preview fallback coverage. Run `npm run eval:agents` for simulated-client operation execution, idempotent retries and audit assertions.

The source Claude manifest, both mirrored skills and the shared package MCP configuration are maintained by SpringRoll. The package builder adapts local paths and generates the public catalog. The **Publish skill** workflow publishes the assembly after a source merge. The publisher's Claude directory dashboard records submission, review and approval independently. [Public distribution](https://github.com/springroll-dev/springroll-skill) · [Connector submission requirements](https://claude.com/docs/connectors/building/submission)
