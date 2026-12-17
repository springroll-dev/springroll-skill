---
name: get-started
description: Deploy a project from the connected agent, verify the workspace and resume a deployment or app task after signing in.
---

# Get started with SpringRoll

Call `springroll_context` once. The local plugin opens a private guest workspace by default. If the host requests a connection, use its OAuth prompt. The member chooses their company workspace or a personal guest workspace and reviews the requested permissions. Return to this conversation after sign-in. Never request credentials in chat.

Name the workspace, role and granted capabilities. When returning to an interrupted task, check that this workspace matches the original one. Continue the read, or check an existing proposal with `springroll_status` and its original operation ID. If the workspace differs, ask the member which workspace they intended before continuing. To connect a team on request, use `springroll_switch_workspace` with action `connect` when available. Otherwise reconnect through the host.

For a first deployment, suggest “Deploy this project with SpringRoll.” Use the member’s own project. Check that the client can access the source. For team work, connect the intended team workspace before sending files. Guest projects stay in their original workspace.

Use `springroll_deploy_project` with one source. If queued, track the operation and deployment with `springroll_status`. If review is required, show the exact plan and wait for approval. Use `springroll_prepare_deploy` when the member asks for a plan first. Leave independent decisions to the assigned reviewer. Follow the build to READY and return the checked link in this conversation. In a team workspace, offer to grant a colleague Can use for the live app or Can edit app for a private draft. Access to a branch and company data are separate decisions.

For a first visit, offer the tasks returned in `starterTasks`. On older servers, offer to open an app from the App Portal. Use `springroll_panel` with view `apps` for the accessible catalog. Deployment inspection starts with `springroll_find_apps` with `view=manage`. If the workspace is empty, explain how to share an app or prepare a first supported project, according to the member's permissions.

Use the SpringRoll deployment skill for changes. For changes requiring review, present the exact preview in the conversation. Wait for explicit approval of that proposal. Only the member may grant additional permissions.
