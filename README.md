# Reignite toolkit

Tools for Reignite Software Performance customers to add to their own builds and pipelines. Each folder is
self-contained: copy what you need into your repository.

| Folder | What it does |
|---|---|
| [`build-stamp/`](build-stamp/README.md) | Writes `reignite-build.json` (repository, branch, commit, build) into your build output, so Reignite's production profilers can tie a trace to the exact code that was running. Install the `Reignite.BuildStamp` NuGet package, import the MSBuild targets file, or run the PowerShell script as a pipeline step. |

Documentation: https://docs.reigniteperformance.com/profiling-in-production/build-stamp.html

## Releasing Reignite.BuildStamp (maintainers)

Plain SemVer; `<Version>` in `build-stamp/Reignite.BuildStamp.csproj` is the single source of truth. nuget.org already
holds 1.0.0-1.0.3 and 1.2.0, so the first release from this repository is **1.2.1**, and `scripts/release-config.json`
(`minimumVersion`) makes the metadata check fail on anything lower.

1. Bump `<Version>`, add a section to [CHANGELOG.md](CHANGELOG.md), merge to `main`.
2. Push the tag `v<version>` on that commit (for example `v1.2.1`).
3. `publish-build-stamp.yml` runs the script tests and the packaging metadata check, then the release guard: it fails
   unless the tag equals the csproj version, the commit is an ancestor of `origin/main`, and the version is not already on
   nuget.org nor lower than the highest published. It then packs (nupkg + snupkg), installs the package into a test web
   project and checks the stamp, and pushes with trusted publishing (OIDC; no API key is stored anywhere).

A manual run of the workflow (`workflow_dispatch`) builds, packs and tests without pushing unless `push` is ticked.

Every Monday `nuget-drift.yml` (no AI involved) fails when `main`'s version has been ahead of nuget.org for more than
`driftThresholdDays` (7, in `scripts/release-config.json`), or when `main` is behind nuget.org.

Shared package metadata (authors, copyright, licence file `packaging/License.txt`, icon `packaging/icon.png`, URLs, tags,
SourceLink, deterministic builds) lives in `Directory.Build.props`. Check locally with `npm test` and `npm run check:packaging`.

## License

Copyright (c) 2019-2027 Reignite Software Performance. All rights reserved.

Reignite Source-Available License 1.0 (see [LICENSE](LICENSE) and [NOTICE](NOTICE)). Development, testing, staging and
evaluation are free. Production use requires an active Reignite plan: https://reigniteperformance.com
