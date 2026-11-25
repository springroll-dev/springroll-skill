# SpringRoll skill

Reusable skill for the complete SpringRoll MCP control plane.

Includes the versioned app-record SDK and editable Next.js, Node,
Docker, Redis and Cloudflare D1 templates. No SpringRoll source
repository access is required. See the skill's app-record reference.

```bash
npx skills add springroll-dev/springroll-skill --skill springroll
```

## Try one purchase approval

[See who can open the app and read a purchase request](https://springroll.dev/examples/purchase-desk-team?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill#request-access).
Switch from the assigned reviewer to another teammate in the fictional example.
Both can launch Purchase Desk. The reviewer sees this request. It stays hidden from the teammate.

[Run a Development pilot with your existing app](https://springroll.dev/blog/vibe-coding-governance?utm_source=github&utm_medium=referral&utm_campaign=springroll_skill#purchase-desk-pilot).
Give your coding agent the pilot prompt, name an owner and check the release and access results before inviting colleagues.

## This repository is generated

Do not edit these files here. They are published automatically from
the SpringRoll application repository, which is the source of truth,
and any change made directly to this repository is overwritten by the
next publish.

The skill's prose is governed by that repository's copy gate, which is
the reason authorship lives there: an agent reads a skill verbatim and
repeats its sentences to a person, so the document answers to the same
rules as any page the product renders.

To change the skill, change it in the application repository and merge
to `main`. Publication follows automatically.
