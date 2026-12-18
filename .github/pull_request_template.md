## What changes and why

<!-- One or two sentences. Link the issue if there is one. -->

## Checklist

- [ ] A changeset is added (`npx changeset`) if this should publish.
- [ ] Docs and JSDoc are updated (`@attr`, `@slot`, `@fires`): the editor data and `llms-full.txt` come from them.
- [ ] Generated files are current (`npm run codegen:manifest -w @swiftwc/ui`, then `codegen:attributes` and `codegen:what-goes-where` in `apps/docs`).
- [ ] Layout changes were looked at on a phone, a tablet and a desktop width.
- [ ] Tests pass for what this touches (see `CONTRIBUTING.md`).
