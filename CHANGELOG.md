# Changelog

All notable changes to Reignite.BuildStamp are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.1] - 2026-12-29

First release from the `reignite-buildstamp` repository. nuget.org already has 1.0.0-1.0.3 and 1.2.0, so this version is
the first that can be published from here.

### Changed
- Versioning is plain SemVer with the csproj `<Version>` as the single source of truth; releases are tagged `v<semver>`
  (this repository previously used `build-stamp-v<semver>`).
- Shared packaging metadata moved into `Directory.Build.props`; copyright is `2019-2027`.
- The package now carries `packaging/License.txt` (the same licence text as the profiler packages) instead of LICENSE and NOTICE.
- `RepositoryUrl` points at the renamed `reignite-buildstamp` repository.

### Added
- Package icon (`icon.png`).
- SourceLink and deterministic builds. No `.snupkg`: this package has no assembly, so there are no symbols to ship.
- Publish guard: the tag must equal the project version, the commit must be on `main`, and the version must not already exist on, or be lower than the highest on, nuget.org.
- Weekly Claude-free drift check (threshold in `scripts/release-config.json`).
- Packaging metadata check with tests (copyright range, icon, licence file, minimum version).
