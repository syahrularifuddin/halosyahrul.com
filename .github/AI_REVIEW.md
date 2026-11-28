# AI PR reviewer setup

This workflow submits an actual GitHub App review after **Continuous Integration** succeeds for the current PR head. Existing CI runs dependency installation and lint only; it does not run tests or a build. Failed/pending CI, stale heads, drafts, incomplete/oversized patches, invalid model JSON and API failures never produce approval. Findings produce REQUEST_CHANGES; a valid zero-finding response produces APPROVE.

## Administrator setup (not performed by this change)

1. Create a dedicated GitHub App with repository permissions **Contents: read**, **Pull requests: read/write**, **Actions: read**. Install it only on this repository. No webhook is needed. Do not use the PR author's identity.
2. Add Actions secrets `REVIEW_APP_ID`, `REVIEW_APP_PRIVATE_KEY` (the generated PEM), and `LLM_API_KEY`. Current VPS secrets do not satisfy these requirements. Never paste keys into source, issues, chat or logs.
3. Optional repository Actions variables: `LLM_BASE_URL` (default `https://midas-stage.telkomdigital.id/karpathy`) and `LLM_MODEL` (default `dpe/alias/deepseek-flash`). The script appends `/chat/completions` to the base, sends Bearer authentication and requests OpenAI-compatible JSON chat completions. Compatibility of this endpoint, including `response_format`, has **not been verified**; if the provider requires `/v1`, configure that in the base URL. No OpenCode configuration or credentials are read.
4. Merge these trusted workflow/script files to the default branch. `workflow_run` uses that branch, not PR code. For bootstrap, dispatch **AI PR Review** with PR number and full current head SHA; the script also requires a successful current-head CI run. Dispatch from the default branch only.
5. Verify a real App approval counts toward your repository's required review policy (App access, required reviewers/CODEOWNERS, rulesets and bypass rules may affect this). In existing branch protection/rulesets, ensure **Dismiss stale pull request approvals when new commits are pushed** is enabled. This change does not inspect or modify protection. A failed CI run does not submit a new approval; stale approvals must be dismissed by GitHub's existing setting.

## Security and limits

Only trusted default-branch scripts execute. No PR checkout, dependency install, artifacts, cache, model tools or generated code execution occurs. The scoped App token is short-lived; credentials are not sent to the model. Diff and limited immutable file contexts are sent to the configured external provider, so obtain authorization to share repository source and review the provider's retention policy.

PR text is explicitly treated as untrusted data. Prompt injection resistance is best-effort, not a guarantee; schema validation cannot prove review quality. Human oversight remains necessary. Binary, renamed/copied, missing/truncated patches, more than 80 changed files, or diffs over 100 KB fail closed. Context is optional and bounded; this is not a whole-repository analysis. Errors log status/reason, not response bodies or keys.

The repository-wide concurrency lock serializes automatic/manual reviews, with a final CI/head recheck immediately before submission and a commit-bound review. GitHub has no atomic compare-head-and-review API: a push can race that final check, so stale-approval dismissal is essential. Duplicate markers suppress normal repeat reviews; API failures can still require manual inspection/retry. There are no merge, deploy or protection changes.

Local validation: `node --test .github/scripts/llm-review.test.mjs` and `node --check .github/scripts/llm-review.mjs`. These are schema unit tests, not live endpoint/App integration tests.

Production deployments remain separate from reviews: a bot approval does not merge a PR or deploy it.
