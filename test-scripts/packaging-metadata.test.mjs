import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { checkCopyrightYears, checkPackageIcon, checkLicenseFile, checkMinimumVersions, YEAR_CHECKED_FILES } from '../scripts/release-lib.mjs';

test('copyright years: only 2019-2027 passes; upstream attribution is ignored', () => {
  const ok = Object.fromEntries(YEAR_CHECKED_FILES.map((f) => [f, 'Copyright (c) 2019-2027 Reignite\nCopyright 2010-2020 Upstream Holder']));
  assert.deepEqual(checkCopyrightYears(ok), []);
  for (const bad of ['Copyright (c) 2019-2026 Reignite', 'Copyright (c) 2025-2027 Reignite', 'Copyright (c) Reignite', 'Copyright (c) 2024-2027 Reignite', 'Copyright (c) 2019-2027, 2028-2029 Reignite']) {
    assert.ok(checkCopyrightYears({ ...ok, LICENSE: bad }).length, bad);
  }
  assert.ok(checkCopyrightYears({ ...ok, NOTICE: null }).some((e) => /NOTICE: missing/.test(e)));
  // the packed licence text uses the (c)-sign form; a wrong range there must fail too
  assert.ok(checkCopyrightYears({ ...ok, 'packaging/License.txt': 'Copyright \u00a9 2019-2026 Reignite Software Performance' }).length);
  assert.deepEqual(checkCopyrightYears({ ...ok, 'packaging/License.txt': 'Copyright \u00a9 2019-2027 Reignite Software Performance' }), []);
  assert.ok(YEAR_CHECKED_FILES.includes('packaging/License.txt'));
});

test('minimum version: a csproj below 1.2.1 fails, 1.2.1 and above pass', () => {
  const p = (v) => [{ path: 'build-stamp/a.csproj', xml: `<Version>${v}</Version>` }];
  assert.deepEqual(checkMinimumVersions(p('1.2.1'), '1.2.1'), []);
  assert.deepEqual(checkMinimumVersions(p('1.3.0'), '1.2.1'), []);
  assert.match(checkMinimumVersions(p('1.2.0'), '1.2.1')[0], /below the minimum 1\.2\.1/);
  assert.match(checkMinimumVersions(p('1.0.0'), '1.2.1')[0], /below the minimum/);
  assert.match(checkMinimumVersions(p('1.2.1-rc.1'), '1.2.1')[0], /below the minimum/);
  assert.match(checkMinimumVersions(p('1.2'), '1.2.1')[0], /not semver/);
  assert.deepEqual(checkMinimumVersions([{ path: 'x', xml: '<IsPackable>false</IsPackable>' }], '1.2.1'), []);
});

test('licence file check flags a missing prop, unpacked file, missing or empty file', () => {
  const props = '<Project><PackageLicenseFile>License.txt</PackageLicenseFile><None Include="$(MSBuildThisFileDirectory)packaging/License.txt" Pack="true" PackagePath="License.txt" /></Project>';
  assert.deepEqual(checkLicenseFile(props, 'text'), []);
  assert.ok(checkLicenseFile(props.replace('<PackageLicenseFile>License.txt</PackageLicenseFile>', '<PackageLicenseFile>LICENSE</PackageLicenseFile>'), 'text').length);
  assert.ok(checkLicenseFile(props.replace('Pack="true"', ''), 'text').length);
  assert.ok(checkLicenseFile(props, null).some((e) => /missing/.test(e)));
  assert.ok(checkLicenseFile(props, '  \n').some((e) => /empty/.test(e)));
});

test('the real csproj is at or above the configured minimum, and the minimum is 1.2.1', async () => {
  const root = path.resolve(import.meta.dirname, '..');
  const cfg = JSON.parse(await readFile(path.join(root, 'scripts', 'release-config.json'), 'utf8'));
  assert.equal(cfg.minimumVersion, '1.2.1');
  const xml = await readFile(path.join(root, 'build-stamp', 'Reignite.BuildStamp.csproj'), 'utf8');
  assert.deepEqual(checkMinimumVersions([{ path: 'build-stamp/Reignite.BuildStamp.csproj', xml }], cfg.minimumVersion), []);
  assert.match(xml, /<Version>1\.2\.1<\/Version>/);
});

test('the real LICENSE/NOTICE/README/props carry 2019-2027 and the real icon is wired', async () => {
  const root = path.resolve(import.meta.dirname, '..');
  const files = Object.fromEntries(await Promise.all(YEAR_CHECKED_FILES.map(async (f) => [f, await readFile(path.join(root, f), 'utf8')])));
  files['Directory.Build.props'] ??= '';
  assert.deepEqual(checkCopyrightYears(files), []);
  assert.deepEqual(checkPackageIcon(files['Directory.Build.props'], await readFile(path.join(root, 'packaging', 'icon.png'))), []);
  assert.deepEqual(checkLicenseFile(files['Directory.Build.props'], files['packaging/License.txt']), []);
});

test('package icon check flags a missing prop, unpacked icon, missing or non-square file', () => {
  const png = Buffer.alloc(24); png.writeUInt32BE(0x89504e47, 0); png.writeUInt32BE(256, 16); png.writeUInt32BE(256, 20);
  const props = '<Project><PackageIcon>icon.png</PackageIcon><None Include="$(MSBuildThisFileDirectory)packaging/icon.png" Pack="true" PackagePath="\\" /></Project>';
  assert.deepEqual(checkPackageIcon(props, png), []);
  assert.ok(checkPackageIcon(props.replace('<PackageIcon>icon.png</PackageIcon>', ''), png).length);
  assert.ok(checkPackageIcon(props.replace('Pack="true"', ''), png).length);
  assert.ok(checkPackageIcon(props, null).length);
  png.writeUInt32BE(100, 20);
  assert.ok(checkPackageIcon(props, png).length);
});
