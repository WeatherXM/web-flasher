import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  WG1200_CHANGELOG,
  WG1200_FIRMWARE_FAMILIES,
  wg1200ChangelogAnchor,
  wg1200ChangelogFor,
  wg1200ChangelogForFirmware,
  wg1200FamilyOf,
  wg1200PublishedFirmware,
  wg1200ReleaseNotesView,
  wg1200ReleaseStatus,
  type Wg1200ManifestFirmware,
} from '../src/lib/flasher/wg1200Changelog';

// A fixed copy of the manifest shape, so these tests do not depend on what is published today.
// (tests/manifest.test.ts checks that every firmware in the real manifest has release notes.)
const FIRMWARES: Record<string, Wg1200ManifestFirmware> = {
  weatherxm: { version: '0.8.34', category: 'weatherxm' },
  weatherxm_0_6_2: { version: '0.6.2', category: 'weatherxm' },
  weatherxm_0_9_4_exp: { version: '0.9.4', category: 'weatherxm', experimental: true },
  meshtastic: { version: '2.8.1-wxm', category: 'meshtastic' },
  meshtastic_standard: { version: '2.8.1-standard', category: 'meshtastic' },
};

const read = (file: string) => readFileSync(path.join(__dirname, '..', file), 'utf8');

describe('WG1200 firmware changelog', () => {
  it('gives every entry a family, a version, a date, a summary and at least one change', () => {
    const families = WG1200_FIRMWARE_FAMILIES.map((f) => f.id);
    for (const e of WG1200_CHANGELOG) {
      expect(families).toContain(e.family);
      expect(e.version).toMatch(/^\d+\.\d+\.\d+(-[a-z0-9.]+)?$/);
      expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(e.date))).toBe(false);
      expect(e.summary.length).toBeGreaterThan(10);
      expect(e.changes.length).toBeGreaterThan(0);
      for (const c of e.changes) {
        expect(c.title.length).toBeGreaterThan(2);
        expect(c.detail.length).toBeGreaterThan(10);
      }
    }
  });

  it('lists each family newest first, with no duplicate release', () => {
    for (const family of WG1200_FIRMWARE_FAMILIES) {
      const dates = WG1200_CHANGELOG.filter((e) => e.family === family.id).map((e) => e.date);
      expect(dates.length, `no release notes for ${family.id}`).toBeGreaterThan(0);
      expect([...dates].sort().reverse()).toEqual(dates);
    }
    const ids = WG1200_CHANGELOG.map((e) => `${e.family}/${e.version}`);
    expect(new Set(ids).size).toBe(ids.length);
    const anchors = WG1200_CHANGELOG.map(wg1200ChangelogAnchor);
    expect(new Set(anchors).size).toBe(anchors.length);
  });

  it('covers WeatherXM, Meshtastic and MeshCore across the families', () => {
    expect(WG1200_FIRMWARE_FAMILIES.map((f) => f.id)).toEqual(['weatherxm', 'meshtastic']);
    expect(WG1200_FIRMWARE_FAMILIES[0].protocols).toEqual(['WeatherXM', 'Meshtastic', 'MeshCore']);
    expect(WG1200_FIRMWARE_FAMILIES[1].protocols).toEqual(['Meshtastic']);
  });

  it('finds release notes by family and version, not by version alone', () => {
    expect(wg1200ChangelogFor('weatherxm', '0.8.34')?.family).toBe('weatherxm');
    expect(wg1200ChangelogFor('meshtastic', '2.8.1-wxm')?.family).toBe('meshtastic');
    expect(wg1200ChangelogFor('meshtastic', '0.8.34')).toBeNull();
    expect(wg1200ChangelogFor('weatherxm', '9.9.9')).toBeNull();
    expect(wg1200ChangelogFor(null, '0.8.34')).toBeNull();
    expect(wg1200ChangelogFor('weatherxm', undefined)).toBeNull();
  });

  it('assigns a manifest entry to a firmware card by category, then by key', () => {
    expect(wg1200FamilyOf('weatherxm_0_6_2', {})).toBe('weatherxm');
    expect(wg1200FamilyOf('meshtastic_standard', {})).toBe('meshtastic');
    expect(wg1200FamilyOf('anything', { category: 'meshtastic' })).toBe('meshtastic');
    expect(wg1200FamilyOf('meshcore', { category: 'meshcore' })).toBeNull();
    expect(wg1200ChangelogForFirmware('weatherxm', FIRMWARES.weatherxm)?.version).toBe('0.8.34');
    expect(wg1200ChangelogForFirmware('weatherxm', { version: '0.8.99', category: 'weatherxm' })).toBeNull();
  });

  it('builds anchors that are valid in a URL fragment', () => {
    expect(wg1200ChangelogAnchor({ family: 'weatherxm', version: '0.8.34' })).toBe('weatherxm-v0-8-34');
    expect(wg1200ChangelogAnchor({ family: 'meshtastic', version: '2.8.1-wxm' })).toBe('meshtastic-v2-8-1-wxm');
    for (const e of WG1200_CHANGELOG) expect(wg1200ChangelogAnchor(e)).toMatch(/^[a-z]+-v[0-9a-z-]+$/);
  });
});

describe('WG1200 release status (from the manifest)', () => {
  const status = (family: 'weatherxm' | 'meshtastic', version: string, firmwares = FIRMWARES) =>
    wg1200ReleaseStatus({ family, version }, firmwares);

  it('marks the builds each card preselects as default', () => {
    expect(status('weatherxm', '0.8.34')).toEqual({ kind: 'default', label: 'Default release' });
    expect(status('meshtastic', '2.8.1-wxm')).toEqual({ kind: 'default', label: 'Default variant' });
  });

  it('marks experimental, legacy and alternative builds as such', () => {
    expect(status('weatherxm', '0.9.4').kind).toBe('experimental');
    expect(status('weatherxm', '0.9.4').label).toMatch(/experimental/i);
    expect(status('weatherxm', '0.6.2')).toEqual({ kind: 'legacy', label: 'Legacy stable · opt-in' });
    expect(status('meshtastic', '2.8.1-standard')).toEqual({ kind: 'variant', label: 'Alternative variant' });
  });

  it('treats an _exp key as experimental even without the flag', () => {
    const firmwares = { ...FIRMWARES, weatherxm_0_9_4_exp: { version: '0.9.4', category: 'weatherxm' } };
    expect(status('weatherxm', '0.9.4', firmwares).kind).toBe('experimental');
  });

  it('follows the manifest when a release is promoted or withdrawn', () => {
    const promoted = {
      weatherxm: { version: '0.9.4', category: 'weatherxm' },
      weatherxm_0_8_34: { version: '0.8.34', category: 'weatherxm' },
    };
    expect(status('weatherxm', '0.9.4', promoted).kind).toBe('default');
    expect(status('weatherxm', '0.8.34', promoted).kind).toBe('legacy');
    expect(status('weatherxm', '0.6.2', promoted)).toEqual({ kind: 'earlier', label: 'Earlier release' });
    expect(wg1200PublishedFirmware({ family: 'weatherxm', version: '0.6.2' }, promoted)).toBeNull();
    expect(wg1200PublishedFirmware({ family: 'weatherxm', version: '0.9.4' }, promoted)?.key).toBe('weatherxm');
  });
});

describe('WG1200 release notes under the build picker', () => {
  it('shows the summary, the change titles and a link to the release on the changelog page', () => {
    const view = wg1200ReleaseNotesView('weatherxm', FIRMWARES.weatherxm, FIRMWARES)!;
    const entry = wg1200ChangelogFor('weatherxm', '0.8.34')!;
    expect(view.title).toBe("What's in v0.8.34");
    expect(view.summary).toBe(entry.summary);
    expect(view.changes).toEqual(entry.changes.map((c) => c.title));
    expect(view.upgradeNote).toBeNull();
    expect(view.href).toBe('/wg1200/changelog#weatherxm-v0-8-34');
  });

  it('flags experimental and legacy builds in the title and carries the install warning', () => {
    const exp = wg1200ReleaseNotesView('weatherxm_0_9_4_exp', FIRMWARES.weatherxm_0_9_4_exp, FIRMWARES)!;
    expect(exp.title).toBe("What's in v0.9.4 (highly experimental)");
    expect(exp.upgradeNote).toMatch(/^Before you install: /);
    expect(wg1200ReleaseNotesView('weatherxm_0_6_2', FIRMWARES.weatherxm_0_6_2, FIRMWARES)!.title).toBe("What's in v0.6.2 (legacy)");
    expect(wg1200ReleaseNotesView('meshtastic_standard', FIRMWARES.meshtastic_standard, FIRMWARES)!.href).toBe(
      '/wg1200/changelog#meshtastic-v2-8-1-standard'
    );
  });

  it('returns nothing for a build without release notes', () => {
    expect(wg1200ReleaseNotesView('weatherxm', { version: '0.8.99', category: 'weatherxm' }, FIRMWARES)).toBeNull();
  });
});

describe('WG1200 changelog wiring', () => {
  it('renders the changelog page from the changelog module and the manifest', () => {
    const page = read('src/pages/wg1200/changelog.astro');
    expect(page).toContain("public/firmware/manifest.json'");
    for (const name of ['WG1200_CHANGELOG', 'WG1200_FIRMWARE_FAMILIES', 'wg1200ReleaseStatus', 'wg1200ChangelogAnchor']) {
      expect(page, `changelog page does not use ${name}`).toContain(name);
    }
  });

  it('has a release notes box in each firmware card, and the page updates both', () => {
    const cards = read('src/components/FirmwareCards.astro');
    const page = read('src/pages/wg1200.astro');
    for (const prefix of ['wxm', 'mesh']) {
      for (const part of ['', '-title', '-summary', '-list', '-upgrade', '-link']) {
        expect(cards, `missing #${prefix}-release-notes${part}`).toContain(`id="${prefix}-release-notes${part}"`);
      }
      expect(page).toContain(`renderReleaseNotes('${prefix}', `);
    }
    expect(cards).toContain('href="/wg1200/changelog"');
    expect(read('src/components/ConnectPanel.astro')).toContain('href="/wg1200/changelog"');
    expect(read('public/sitemap.xml')).toContain('https://flasher.weatherxm.com/wg1200/changelog');
  });
});
