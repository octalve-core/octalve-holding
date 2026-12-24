# Octalve Holding

Public-facing Octalve website and Octalve Smart gateway. Workspace owns authenticated identity, projects, finance, support and AI administration. Cloud and Vault remain separate systems.

## Development

Use the pnpm version declared in package.json and a compatible Node.js 22 release (22.6+ for native TypeScript test support).

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm smart:check
pnpm build
```

Local website: http://localhost:3000. Workspace production: https://workspace.octalve.com.

## Architecture and release documentation

- [Smart and Workspace roadmap](docs/OCTALVE_SMART_WORKSPACE_ROADMAP.md)
- [Public knowledge foundation](docs/OCTALVE_SMART_KNOWLEDGE.md)
- [Workspace Phase 03–05 release](https://github.com/octalve-core/octalve-workspace/blob/main/docs/SMART_PHASE_03_05_RELEASE.md)
- [Workspace Phase 06 release gates](https://github.com/octalve-core/octalve-workspace/blob/main/docs/SMART_PHASE_06_RELEASE.md)
- [Isolated preview configuration](https://github.com/octalve-core/octalve-workspace/blob/main/docs/SMART_ISOLATED_PREVIEW.md)

## Production safety

Keep provider, database and service credentials server-side. Preview environments must use isolated credentials and synthetic data. Do not transfer Workspace database credentials to Holding for Smart integration. Never commit local environment files. Rotate exposed credentials through a coordinated incident response; removing a file from the current tree is not credential revocation.

Use reviewed pull requests and verify builds, Smart regression tests and the companion Workspace integration workflow. Record exact commits, deployment IDs, database recovery points and release evidence. A successful build or lexical benchmark does not authorize hybrid production activation. Follow the exact-index benchmark and independent approval gates in the Workspace release documentation.

For rollback, preserve known-good deployment IDs, disable affected optional Smart flags when appropriate, and follow the independently reviewed policy rollback procedure. Do not drop tables or reverse additive migrations blindly. Verify public chat, authentication and existing business workflows after any change.

## Operational evidence

Keep benchmark results, deployment status and approval records distinct. Do not record raw customer conversations or secrets in telemetry. Establish an approved retention policy before scheduling deletion. Report missing cost or usage data as unknown, not zero.
