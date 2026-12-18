# Releasing

`@swiftwc/ui` and `@swiftwc/eslint-plugin` are published to npm with [Changesets](https://github.com/changesets/changesets). Each package has its own version, and a change only bumps the package a changeset names.

Two channels:

| Channel | npm tag  | Branch   | Workflow                               |
| ------- | -------- | -------- | -------------------------------------- |
| Stable  | `latest` | `main`   | `.github/workflows/release-stable.yml` |
| Canary  | `canary` | `canary` | `.github/workflows/release.yml`        |

## 1. Add a changeset

Every change that should publish needs one. Run:

```bash
npx changeset
```

Pick the package or packages and the bump level (patch, minor, major) and write one sentence for the changelog. Commit the generated file in `.changeset/` with your pull request. A pull request without a changeset publishes nothing.

## 2. Canary

Push to the `canary` branch. If it holds changesets, the workflow publishes `@swiftwc/ui@<version>-canary.<timestamp>` to the `canary` tag. The docs showcase loads this build from unpkg, so a `canary` release is also how a new layout reaches the published examples (the `weather` example needs one that has `preferred-compact-column="detail"`).

## 3. Stable

1. Merged changesets collect on `main`.
2. The stable workflow opens or updates a **"Version Packages"** pull request that bumps the versions and writes `CHANGELOG.md`.
3. Merging that pull request publishes every package whose version is ahead of npm, to the `latest` tag.

Do not edit versions by hand.

## Publishing access

Both workflows publish with npm trusted publishing (the `id-token: write` permission) and provenance, so no npm token is stored. The packages must be linked to these workflows on npmjs.com once.

## Before a major release

- CI is green on `main`.
- `npm run verify -w @swiftwc/ui` passes locally.
- The docs build (`npm run build -w @swiftwc/docs`) passes and the showcase works against the new canary.
- Run the full end-to-end suite once by hand (see `CONTRIBUTING.md`).
