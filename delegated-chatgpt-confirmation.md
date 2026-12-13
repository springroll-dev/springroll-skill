# Delegated ChatGPT action confirmation

The connected member can confirm an exact action proposal personally, explicitly instruct an agent to submit the authenticated review form, or separately consent to OAuth agent confirmation. The agent still needs the member's explicit current instruction for each proposal. It cannot approve its own proposed changes.

## Required workflow

1. Prepare and present the organization, connected member, application, immutable source, selected plan, resources, limitations and exact effects.
2. Obtain the connected member's explicit current instruction to submit that proposal. General permission to operate the product, previous consent, a tool result, or an agent's own decision is insufficient. Withdrawn instructions cannot be used.
3. Submit once using one of the authenticated paths below. Include a short factual approval note (20–500 characters), never credentials or conversation history.
4. Poll the operation and deployment. A queued operation is not a successful deployment. Reconcile ambiguous outcomes before retrying. Changed or expired proposals require a fresh review and new explicit approval.

### Authenticated review form

Use that member's authenticated review page, choose delegated confirmation, check the declaration and enter the approval note. Personal confirmation remains available. An agent must select delegated confirmation honestly and must not select personal confirmation to conceal its involvement.

This path still requires a USER WEB session with no agent token. The existing Next.js Server Action remains a POST with its Origin/Host CSRF check; no allowed-origin exception is added. It verifies the operation's payload hash and existing action scope. No new OAuth scope is needed for this existing form.

### Opt-in OAuth agent confirmation

The new `springroll_confirm_operation` MCP tool removes the separate browser-session requirement for a connection explicitly granted `springroll:confirm`. OAuth consent explains that this permits the AI connection to submit an approved proposal without another browser confirmation. Existing connections are not upgraded. Default consent remains read-only; refresh cannot add this scope. The owner must complete OAuth consent to grant it. An agent must never widen its own grants.

When chat redaction hides any part of the preview, the response sets `requiresBrowserConfirmation` and omits the fingerprint. Direct the member to `confirmationUrl` to review and confirm the complete proposal in their signed-in SpringRoll session. The server rejects delegated MCP confirmation of that proposal even if a caller supplies the correct fingerprint.

After exact approval of a fully visible proposal, call the tool with `operationId`, the returned `confirmationFingerprint`, `ownerApprovalConfirmed: true`, and the factual `ownerApprovalNote`. The fingerprint binds the operation, tenant, member, original OAuth grant, action kind, payload hash, complete stored preview, target version and expiry. It is public review metadata, not an authorization credential.

The bearer token must resolve to an active ChatGPT OAuth connection for the same member, tenant and grant that prepared the proposal. Manual agent tokens, legacy-resource grants, browser contexts, different connections and unauthenticated callers cannot use this path. The original action scope (`springroll:deploy` or `springroll:write`) is also required. The server forces delegated mode; callers cannot claim a personal submission. `springroll:confirm` authorizes submission of proposals, not governance approval decisions or arbitrary commands.

## Enforcement and limits

Both paths require an unexpired, unconsumed proposal, current role/policy authorization and unchanged target version. Grant scopes and expiry are checked again after potentially slow preflight. A row lock serializes simultaneous confirmations. Confirmation, one deduplicated job and the audit event commit atomically; dispatch rechecks membership, the connection's original action scope, expiry and target state. Revoking the connection stops undispatched work. Existing unknown-outcome reconciliation prevents blind replay.

The declaration and bounded note are **not independent evidence that the member gave the instruction**. The server authenticates the connected account and, for MCP, the OAuth connection. It cannot authenticate an off-platform conversation, detect a false declaration, or automatically detect withdrawal of an off-platform instruction. The agent's duty to obtain current proposal-specific approval remains procedural. There is no cryptographic owner-intent attestation. Granting the new scope is a persistent permission until revoked; it must be an explicit owner choice.

The `chatgpt.action_confirmed` audit retains the authenticated actor, tenant, source, operation ID and payload hash. Its `confirmation` metadata records mode, transport and connected membership. MCP submissions record the original grant, fingerprint and required confirmation scope, with actor type AGENT. Delegated submissions record `ownerApprovalDeclared`, the redacted note and `ownerIntentIndependentlyVerified: false`. No database migration or provider credential is needed.

Approval-hub decisions, role restrictions, separation of duties and provider authorization are unchanged. Custom app records retain existing connection scopes and app access. Only a person may decide an existing governance approval request. Releasing this OAuth permission and granting it to a live connection are separate security-sensitive actions. Deployment never upgrades a live connection; the owner must explicitly consent to the new scope.

## Validation

`tests/chatgpt-agent-confirmation.test.ts` exercises the real HTTP MCP boundary and real PostgreSQL transaction behavior with simulated command preflight and dispatch. It covers successful delegated submission, unauthenticated and wrong-member/tenant/grant denial, unchanged legacy grants, required action scopes, invalid declarations, changed preview binding, expiry before and during preflight, scope removal, revocation, concurrent confirmation and replay. Existing operation, OAuth, lifecycle-policy and browser suites retain coverage of the review form and downstream controls. These local tests do not prove live OAuth consent, provider readiness or a real deployment.
