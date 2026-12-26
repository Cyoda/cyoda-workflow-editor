Changesets release mechanism for the Cyoda Workflow Editor monorepo

A recipe for shipping the Cyoda Workflow Editor TypeScript/pnpm workspace monorepo to npm using the same discipline we use for Go releases:

* CI is the only publisher
* No manual npm publish from laptops
* Release branches are optional but supported
* Pre-release candidates are first-class
* Changesets is the source of truth for what gets versioned and published
* Git tags are outputs of a release, not the thing that decides package versions

This is the correct model for the Cyoda Workflow Editor repository because it has multiple publishable packages:

* @cyoda/workflow-core
* @cyoda/workflow-graph
* @cyoda/workflow-layout
* @cyoda/workflow-monaco
* @cyoda/workflow-react
* @cyoda/workflow-viewer

and two non-publishable packages that must remain private:

* cyoda-workflow-editor (root)
* @cyoda/docs-embed-demo

⸻

Goals

* Changesets are the source of truth. Each change intended to affect a published package carries a .changeset/*.md entry that says which packages bump and why.
* Only CI publishes. No npm publish from developer machines.
* Stable and prerelease releases are both supported.
* Release branches can isolate a release bundle when needed.
* Preflight checks gate the release PR / release branch.
* Provenance by default. npm attestations via GitHub Actions OIDC. Authentication is OIDC trusted publishing with staged publishing: CI stages, and a human approves. NPM_TOKEN is used only to bootstrap a brand-new package.
* Multi-package correctness. Only changed public packages version and publish; private workspace packages never publish.

⸻

Pieces

Piece	Responsibility
.changeset/*.md	Declares which publishable packages change and what semver bump they need
.github/workflows/ci.yml	Runs install, typecheck, build, test on pushes/PRs
.github/workflows/release-preflight.yml	Validates release readiness on release PRs or release branches
.github/workflows/release.yml	Runs Changesets release flow in CI and publishes to npm
.changeset/config.json	Controls Changesets behaviour for the monorepo
package.json files in each publishable package	Package metadata, exports, files, license, access
npm dist-tags	latest for stable; next / rc / beta / alpha for prereleases
GitHub Release / tags	Release record after publish; not the mechanism for package version calculation

⸻

Invariants

Lock these in:

* Never publish from a developer laptop.
* Never force-move a release tag.
* Private packages stay private.
* Changesets determine package versions.
* CI is the only thing allowed to publish.
* OIDC trusted publishing with staged publishing is the only publish path. CI stages versions, and a maintainer approves them on npm.
* If NPM_TOKEN is used at all, it is only for bootstrapping a brand-new package and is removed straight afterwards.

⸻

What changes from the single-package model

The original doc assumes:

* one package
* one root package.json version
* one tag like v1.2.3
* tag must match root package version

That is wrong for the Cyoda Workflow Editor repository.

In this monorepo:

* there are multiple package versions
* several packages may publish in one release
* some releases affect only one or two packages
* the root package is private and must not drive published versioning

So for Cyoda Workflow Editor:

* do not use “tag must equal root package version”
* do not use root package.json as the authoritative published version
* do use Changesets to generate the package version bumps
* do let CI publish only the changed publishable packages

⸻

Package boundaries

Publishable

* @cyoda/workflow-core
* @cyoda/workflow-graph
* @cyoda/workflow-layout
* @cyoda/workflow-monaco
* @cyoda/workflow-react
* @cyoda/workflow-viewer

Never published

* cyoda-workflow-editor
* @cyoda/docs-embed-demo

These must remain "private": true.

⸻

Day-to-day development flow

For every PR that changes a publishable package:

1. Make the code change.
2. Add a changeset:

pnpm changeset

3. Select the affected package(s).
4. Choose the semver bump:
    * patch for fixes
    * minor for backward-compatible features
    * major for breaking changes
5. Write a short human-readable summary.
6. Commit the .changeset/*.md file with the code.

If a PR only affects private/demo code or internal repo tooling and should not publish any package, no changeset is needed.

This becomes the release ledger for the monorepo.

⸻

Stable release procedure

Option A — simple flow from main

Use this most of the time.

1. Merge normal feature/fix PRs into main, each with their own changeset entries.
2. When you want to ship, open or update the Changesets release PR.
3. Review the generated version bumps and changelog entries.
4. Merge the release PR.
5. CI publishes the changed public packages to npm under latest — as *staged* versions that a maintainer must approve on npmjs.com before they go live (see "Approving a staged release").
6. CI optionally creates a Git tag and/or GitHub Release representing that release batch.

Option B — release branch flow

Use this when you want to bundle, stabilise, and test a release candidate.

1. Cut a release branch:

git checkout main && git pull
git checkout -b release/2026-04-cyoda-workflow-editor
git push -u origin release/2026-04-cyoda-workflow-editor

2. Target stabilization/fix PRs at the release branch.
3. Ensure every publishable change still carries a valid changeset.
4. Run release preflight on the release branch.
5. When ready, open a consolidating PR from release/... back to main.
6. Merge via merge commit, not squash, so the individual fix commits remain visible.
7. Let the Changesets release PR and CI publish from main.

This preserves the original document’s “release branch isolates the bundle” discipline, but the actual version bumping is still done by Changesets rather than by manually editing one package version.  ￼

⸻

Prerelease / RC flow

Changesets supports prerelease mode, which is the correct equivalent of the original v1.2.3-rc.1 model for a monorepo.

Enter prerelease mode

From the release branch or a dedicated stabilization branch:

pnpm changeset pre enter rc

This tells Changesets that the next release cycle should publish prerelease versions such as:

* @cyoda/workflow-core@0.4.0-rc.0
* @cyoda/workflow-react@0.4.0-rc.0

Then:

pnpm changeset version

Commit the resulting package version updates.

Publish prereleases

CI publishes those packages under a prerelease dist-tag, typically rc or next, not latest.

Consumers opt in explicitly, e.g.:

npm install @cyoda/workflow-core@rc

Leave prerelease mode

When the release candidate is accepted:

pnpm changeset pre exit
pnpm changeset version

Commit the final stable versions, merge to main, and let the release workflow publish to latest.

This is the correct monorepo replacement for the original “tag v1.2.3-rc.1, then later tag v1.2.3” flow.  ￼

⸻

Release workflow

For Cyoda Workflow Editor, the release workflow should be Changesets-driven, not “root tag matches root package version”.

Recommended trigger

Use one of these:

Preferred

Run on push to main and let the Changesets action either:

* open/update a version PR, or
* publish if the version PR has just been merged

Acceptable alternative

Manual trigger via workflow_dispatch while bootstrapping

Workflow responsibilities

The release workflow should:

1. check out the repo
2. install dependencies with pnpm
3. build and test
4. run Changesets action
5. if there are pending changesets:
    * create/update a Version Packages PR
6. if versions have just been merged and packages are ready:
    * stage changed public packages (`npm stage publish`, see "Provenance and authentication")
7. create the git tags and GitHub Releases for the staged packages
8. (manual, outside CI) a maintainer approves the staged versions on npm

It must not

* publish the root package
* publish the demo app
* require a single root version/tag match
* assume all packages always release together

⸻

Preflight checks

Keep preflight. It is useful.

For Cyoda Workflow Editor, preflight should validate:

* CI passes for the whole workspace
* all changed public packages have valid package metadata
* pnpm pack / publish dry-run succeeds for affected public packages
* private packages are not accidentally publishable
* no package version already exists on npm for the versions about to be released
* changelog/release notes generation looks sane
* prerelease mode state is correct if doing an RC

This is the monorepo equivalent of the original document’s “duplicate version, dry-run publish, changelog” checks.  ￼

⸻

Tags and GitHub Releases

For this repo, tags are release markers, not the package version source of truth.

Recommended rule:

* after a successful publish batch, CI may create a Git tag such as:
    * release-2026-04-24
    * or monorepo-release-2026-04-24-1
* or you can create GitHub Releases without relying on semver tags at repo root

If you really want semver-like tags, use them to mark the release batch, not to drive the package versions. For example:

* cyoda-workflow-editor-release-2026.04.24

Do not pretend that one repo tag equals all package versions.

That is the main conceptual shift from the original doc.  ￼

⸻

Provenance and authentication

Current setup: OIDC trusted publishing + staged publishing (no token)

Since 2026-11 `release.yml` publishes with **npm trusted publishing**. No npm token is stored anywhere.

Why we moved off tokens: npm has revoked classic (Automation) tokens. The granular "Bypass 2FA" tokens that replaced them expire after at most 90 days, so a release would quietly break at the next publish. An expired token shows up as `E404 Not Found - PUT https://registry.npmjs.org/@cyoda%2f… — '…' is not in this registry`. That happened to the 0.4.0 and 0.8.0 releases.

How it is wired:

* `release.yml` has `permissions: id-token: write`. GitHub mints an OIDC token, and npm swaps it for a short-lived publish credential.
* `release.yml` upgrades npm to an exact 11.x version. Trusted publishing needs npm ≥ 11.5.1, `npm stage publish` needs a recent 11.x, and Node 22 ships npm 10.
* `pnpm release` (`scripts/release-publish.mjs`) does **not** run `changeset publish`. That command can only run plain `npm publish` (through `pnpm publish`), which the trusted publisher refuses with `E403 OIDC permission denied for this action` because only staged publishing is allowed. For each public package whose version is not on npm yet, the script:
  1. runs `pnpm pack`, which rewrites `workspace:`/`catalog:` specifiers to real versions, the same as `pnpm publish`;
  2. runs `npm stage publish <tarball> --tag <latest|pre tag> --access public --provenance`;
  3. creates the git tag `<name>@<version>` and prints `New tag: <name>@<version>`. changesets/action reads those lines to push the tags and create the GitHub releases, as it did after `changeset publish`.
  Run `node scripts/release-publish.mjs --dry-run` with npm ≥ 11.21 to check packing and staging without changing anything.
* `NPM_TOKEN` is **not** passed to the Changesets action. Without it, changesets/action (≥ 1.6) logs "using npm trusted publishing" and leaves `.npmrc` alone. `setup-node` gets no `registry-url`, so it doesn't write a placeholder-token `.npmrc` either.
* Provenance (`publishConfig.provenance: true`) works as before.

Settings for each package on npmjs.com (all six: core, graph, layout, monaco, react, viewer), under package → Settings → Trusted Publisher → GitHub Actions:

* Organization: `Cyoda`; repository: `cyoda-workflow-editor`; workflow filename: `release.yml`; environment: blank.
* **"Allow npm publish": unchecked.** CI may then only *stage* versions with `npm stage publish`, and they stay held until a maintainer approves them. If the workflow or one of its dependencies is compromised, it still can't put a version live by itself.
* **"Allow npm dist-tag": unchecked.** CI never runs `npm dist-tag`. Normal releases get `latest`, and prereleases get `rc`/`next`, as part of `npm stage publish --tag`. A staged version's tag can't be changed afterwards; to change it, reject the staged version and stage it again. Move a dist-tag by hand if you ever need to.

The trusted-publisher config refers to the workflow by **filename**. Renaming `release.yml` breaks publishing until every package's config is updated.

Approving a staged release (a step in every release)

1. Merge the "Version packages" PR. The Release workflow stages the versions and should go green. The git tags and GitHub releases are created at this point, before npm approval. If a staged version is rejected, delete its tag and release.
2. The new versions are **staged, not live**. `npm view @cyoda/<pkg> version` still shows the old version, and consumers can't install the new one yet. This is expected, not a broken release.
3. A maintainer with publish rights on the `@cyoda` packages approves the staged version of each package in the batch. Two-factor auth is required. Do it on npmjs.com or from a laptop with npm ≥ 11.21: `npm stage list @cyoda/<pkg>` to get the stage id, `npm stage download <id>` to inspect the tarball if you want, then `npm stage approve <id>`. The short-lived CI credential can't run `npm stage` subcommands, so approval always needs a person.
4. Then check the registry. Allow about 3 minutes for it to update, then run `npm view @cyoda/<pkg> version` for each package. Only after that, bump downstream consumers such as `cyoda-dev-console`.

Bootstrap exception (new packages only)

A trusted publisher can only be set on a package that already exists on npm. To publish a **brand-new** `@cyoda/*` package for the first time, use a short-lived granular token: read/write on the `@cyoda` scope, with the shortest expiry. "Bypass 2FA" is **not** needed, because `npm stage publish` works with any token type and staging can create a new package. Put the token in a temporary `NPM_TOKEN` secret and pass it to the Changesets action, which writes it to `~/.npmrc`. Approve the staged first version, then set up the new package's trusted publisher, remove the token from the workflow, and delete the secret.

⸻

What to carry forward from the Go process

Go mechanism	Cyoda Workflow Editor monorepo equivalent
Release branches	Optional release/* branches for stabilization
Preflight checks	release-preflight.yml validating workspace release readiness
Signed tags	Optional release-batch tags signed by maintainer/CI
CI-only publishing	Same, mandatory
Smoke test candidate	pnpm pack + install published tarball/package into a fixture consumer
Prerelease candidates	Changesets prerelease mode + npm rc / next dist-tags
GitHub Release notes	Generated from release PR / published batch

⸻

First release checklist for Cyoda Workflow Editor

* CI passes on main
* All six publishable packages have correct name, files, main, exports, types, license, publishConfig.access
* Root package is private
* Docs demo package is private
* .changeset/config.json is correct
* At least one valid .changeset/*.md entry exists for the packages you want to publish
* release.yml is Changesets-aware
* release-preflight.yml is committed
* pnpm pack / publish dry-run succeeds for affected packages
* NPM_TOKEN exists only if still needed for bootstrap (brand-new packages only)
* npm trusted publishers (staged publishing) configured after first successful publish
* no manual npm publish from any laptop
* .nvmrc or equivalent pins Node version
* prerelease flow tested if you want RCs before stable

⸻

Operational rules for the team and for AI coding agents

Add these to the repo guidance:

* Never bypass Changesets for publishable package changes.
* Never publish from a laptop.
* Never make the root package the published version authority.
* Never make private packages publishable.
* Never replace the monorepo release flow with a single-package root-tag model.
* If changing release workflows, preserve:
    * CI-only publishing
    * prerelease support
    * public package filtering
    * provenance
    * preflight validation

⸻

Recommended release policy for this repo

For Cyoda Workflow Editor, this is the cleanest practical policy:

1. normal PRs land on main with changesets
2. Changesets action maintains a version PR
3. merge the version PR when ready
4. CI stages changed public packages, and a maintainer approves them on npm
5. use prerelease mode when you want RCs
6. use release branches only when you need consolidation/stabilization
7. use tags/releases as markers, not as the version authority

⸻

Permanent staging branch (standard integration target)

This repo uses a permanent, long-lived `staging` branch as the standard
integration target. It refines the policy above:

* All feature/fix PRs and all Renovate dependency PRs target `staging`, not `main`.
* `staging` runs CI and release preflight on every push and PR, but never
  publishes to npm and never runs `changeset version`. It only accumulates
  `.changeset/*.md` entries.
* To cut a release, open a PR `staging → main` and merge it as a merge commit
  (not squash), so the changeset files reach `main`.
* On `main`, the Changesets action opens/updates the "Version Packages" PR;
  merging it publishes the changed public packages to `latest` as staged
  versions, which go live once a maintainer approves them on npmjs.com. `main`
  remains the only publisher.
* Dependency updates are handled by **Renovate**, not Dependabot (which mangled
  the pnpm `catalog:` lockfile specifiers and could not `--frozen-lockfile`). See
  the "Dependency updates (Renovate)" section below.
* `release.yml`'s `workflow_dispatch` runs the Changesets action against `main`
  only — it is a safe manual fallback, never an arbitrary-branch publish.
* Version-pinned `release/*` branches remain supported for occasional ad-hoc
  stabilization bundles, but are not the day-to-day flow.

All original invariants still hold: CI-only publishing, publish-from-`main`,
Changesets as the version authority, private packages never publish.

⸻

Why the "Version packages" PR needs a GitHub App token

`main` branch protection requires the `validate` (CI) and `preflight`
(Release Preflight) status checks. The Changesets action opens the
"Version packages" PR (head branch `changeset-release/main`). If that PR is
authored with the built-in `GITHUB_TOKEN`, GitHub's recursion guard refuses to
trigger any workflow from it — CI and preflight land in `action_required` and
never post a result, so the required checks can never be satisfied and the PR is
permanently un-mergeable except by an admin override. That admin override is a
recurring per-release stumble, not a fix.

The fix (in `release.yml`):

* `actions/create-github-app-token` mints a short-lived token from a GitHub App
  (`secrets.RELEASE_APP_CLIENT_ID` + `secrets.RELEASE_APP_PRIVATE_KEY`). The
  action's `app-id` input is deprecated in favour of `client-id`, so the app's
  Client ID is used.
* That token is passed to `actions/checkout` and to the Changesets action's
  `GITHUB_TOKEN` env. The Version PR is then authored by the app — a non-
  `GITHUB_TOKEN` identity — so it triggers `validate` and `preflight` like any
  human PR and merges with no admin.

The GitHub App needs repository permissions **Contents: read & write** (push the
`changeset-release/main` branch, create tags/releases) and **Pull requests: read
& write** (open/update the Version PR), and must be installed on this repo. It
does **not** publish to npm — that uses npm trusted publishing (OIDC) —
and it never pushes to `main` (the Version PR is still merged by a human).

Companion change (in `release-preflight.yml`): the `preflight` job guard also
runs on PRs whose base is `main` (so it runs on the Version PR), and the
informational `changeset status` step is skipped when the head is
`changeset-release/main`. On that branch every package is "changed since `main`"
with the changesets already consumed, which would otherwise trip
`changeset status`'s legitimate "packages changed but no changeset" exit-1 gate.

If the app secrets are absent, `release.yml` fails at the token step — so the
App must be created and its secrets added **before** this change reaches `main`.

⸻

Dependency updates (Renovate)

Dependency updates are handled by **self-hosted Renovate**, not Dependabot.

**Why not Dependabot.** This workspace pins every dependency through the pnpm
`catalog:` protocol (`pnpm-workspace.yaml`). Dependabot's pnpm support rewrites a
catalog dependency's lockfile importer specifier from `specifier: 'catalog:'` to a
pinned version (observed on `vitest`, which is both a direct dep and carries
peer-version suffixes). The manifest still says `catalog:`, so every downstream
`pnpm install --frozen-lockfile` fails with `ERR_PNPM_OUTDATED_LOCKFILE` and CI
dies before it does anything — a recurring, manual-fix "noise generator."

**How Renovate is wired** (`.github/renovate.json` + `.github/workflows/renovate.yml`):

* Renovate understands `catalog:` natively — it edits the catalog in
  `pnpm-workspace.yaml` and regenerates a valid lockfile, so the corruption above
  cannot happen.
* It runs **self-hosted** on a weekly schedule (plus `workflow_dispatch`) via the
  same `cyoda-go-release-bot` App token (`RELEASE_APP_*`) — no second GitHub App.
  App-authored PRs trigger `validate`/`preflight` like human PRs (same recursion-
  guard reasoning as the Version PR above).
* Policy: **security at once, routine updates monthly, the rest on request.**
  `dependencyDashboardApproval: true` means an update opens **no PR** unless a rule
  below says otherwise — it is listed on the "Dependency Dashboard" issue and a PR
  is opened only when you tick its box. That issue is Renovate's control panel and
  stays open permanently.
  `vulnerabilityAlerts` overrides that (`dependencyDashboardApproval: false`,
  `minimumReleaseAge: null`, `prCreation: immediate`) so vulnerability fixes land
  as PRs right away. `osvVulnerabilityAlerts: true` adds OSV-based detection that
  does not depend on the App having GitHub-alert read access.
* `baseBranchPatterns: ["staging"]` — dependency PRs target `staging`, same as before.
* `packageRules` put minor/patch updates into two groups that open one PR each per
  month without a tick: **dev tools** (tools that never reach the published
  packages) and **github actions**. Majors, runtime dependencies, `typescript` and
  `tsup` still need a tick, and security PRs stay separate. The groups' schedule is
  days 1-7 of the month, so that it always contains one of the weekly Monday runs;
  Renovate's own `schedule:monthly` preset covers only the early hours of the 1st
  and would almost never coincide with one.
* Renovate reads its config from the default branch only, so a change to
  `.github/renovate.json` takes effect once it reaches `main`, not on `staging`.
* `minimumReleaseAge: "14 days"` mirrors the `minimumReleaseAge: 20160` supply-
  chain cooldown in `pnpm-workspace.yaml`.
* Renovate also manages the `github-actions` ecosystem (via `config:recommended`),
  which is why `dependabot.yml` was removed entirely rather than trimmed.

**App permissions Renovate needs on `cyoda-go-release-bot`** (beyond the Contents
+ Pull requests it already has for releases):

* **Issues: read & write** — to create/update the Dependency Dashboard issue.
* **Workflows: write** — to update `.github/workflows/*` when an Actions update is
  approved (GitHub App tokens cannot modify workflow files without it).

If those are missing, the first Renovate run logs an error creating the dashboard
issue / pushing workflow changes; add them in the App settings and re-run.

**Post-cutover step (do only after the first Renovate run succeeds):** disable
GitHub's native Dependabot **security updates** so security fixes don't come from
both bots (the Dependabot ones would re-introduce the catalog corruption):

    gh api -X DELETE repos/Cyoda/cyoda-workflow-editor/automated-security-fixes

Leave **Dependabot _alerts_** (the advisory scanner, `repos/.../vulnerability-alerts`)
**enabled** — Renovate reads it. Only the automatic _fix PRs_ are being turned off.
