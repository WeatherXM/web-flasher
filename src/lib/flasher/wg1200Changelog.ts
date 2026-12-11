/**
 * WG1200 firmware release notes, grouped by firmware family, newest first within a family. Shown on
 * /wg1200/changelog and, for the build picked in each firmware card, under the build picker of /wg1200.
 *
 * Every firmware in public/firmware/manifest.json needs an entry here with the same family and version (a test
 * checks it). Whether a build is the default, experimental, legacy or a variant comes from the manifest (its key
 * and the `experimental` flag), and so do the commit, source repository and size; none of that is repeated here.
 */

export type Wg1200FirmwareFamily = 'weatherxm' | 'meshtastic';

export interface Wg1200FirmwareFamilyInfo {
  id: Wg1200FirmwareFamily;
  title: string; // as on the firmware card of /wg1200
  protocols: string[]; // what the gateway speaks while this firmware runs
  description: string;
}

export const WG1200_FIRMWARE_FAMILIES: Wg1200FirmwareFamilyInfo[] = [
  {
    id: 'weatherxm',
    title: 'WeatherXM Tri-Protocol Gateway',
    protocols: ['WeatherXM', 'Meshtastic', 'MeshCore'],
    description:
      'Keeps the WG1200 a full WeatherXM gateway and can also publish the paired station as Meshtastic and MeshCore ' +
      'sensor telemetry.',
  },
  {
    id: 'meshtastic',
    title: 'Full Meshtastic Node',
    protocols: ['Meshtastic'],
    description:
      'Turns the WG1200 itself into a native Meshtastic device. WeatherXM gateway operation pauses while it runs; ' +
      'the WeatherXM identity stays protected, so you can switch back at any time.',
  },
];

export interface Wg1200ChangelogEntry {
  family: Wg1200FirmwareFamily;
  version: string; // "0.8.34" or "2.8.1-wxm", as in the manifest
  date: string; // release date, YYYY-MM-DD
  summary: string; // one sentence: what the release is for
  changes: { title: string; detail: string; links?: { label: string; href: string }[] }[];
  upgradeNote?: string; // what to know before installing it
}

export const WG1200_CHANGELOG: Wg1200ChangelogEntry[] = [
  {
    family: 'weatherxm',
    version: '0.9.6',
    date: '2026-12-11',
    summary:
      'Keeps the TLS input record buffer at 16 KB so Cloud AI touchscreen images of any size (3.5 KB to 42 KB) render without dropping the bridge connection.',
    changes: [
      {
        title: 'Fixed mbedTLS 4 KB input buffer shrink on Cloud AI images',
        detail:
          'Disables CONFIG_MBEDTLS_SSL_VARIABLE_BUFFER_LENGTH (and pins MBEDTLS_DYNAMIC_BUFFER off) so mbedTLS no longer shrinks the 16 KB TLS input buffer down to 4 KB after handshake, eliminating device_offline disconnects on display_draw_image.',
      },
    ],
  },
  {
    family: 'weatherxm',
    version: '0.9.5',
    date: '2026-12-11',
    summary:
      'Fixes Cloud AI Bridge disconnects when pushing JPEG visuals to the 480x480 touchscreen and fixes weather.read timestamp reporting.',
    changes: [
      {
        title: 'Reliable Cloud AI touchscreen images',
        detail:
          'Fixes an ESP-IDF TLS WebSocket frame-header read bug where large display_draw_image JPEG payloads (~30 KB Base64) could drop the Cloud Bridge connection with device_offline.',
      },
      {
        title: 'Accurate weather.read timestamps',
        detail:
          'Readings received before clock sync are backfilled with their receive time once SNTP syncs, and reported as null instead of 0 until then.',
      },
    ],
  },
  {
    family: 'weatherxm',
    version: '0.9.4',
    date: '2026-12-07',
    summary:
      'Preview of the AI Assistants and Cloud MCP features with a redesigned Web Console.',
    changes: [
      {
        title: 'AI Assistants and Cloud MCP',
        detail:
          'The gateway can be paired with cloud AI assistants over the Cloud MCP bridge: start at Settings → Connect ' +
          'AI on the touchscreen to get a pairing code. The Connected AI Assistants list shows the active clients ' +
          'and lets you revoke one without unpairing the others. OpenClaw and the local Home Assistant / LAN REST ' +
          'API are part of the same preview.',
      },
      {
        title: 'Redesigned Web Console and touchscreen',
        detail:
          'A weather-first Home, a Station & Radio Hub and a single Control Center replace the earlier layout, with ' +
          'light and dark themes. The Live Weather Trends chart shows empty axes until the first reading arrives ' +
          'instead of sample curves, the header never cuts off the IP address, and no tab scrolls sideways on phones.',
      },
      {
        title: 'Station and connectivity fixes',
        detail:
          'Restores the fallback and automatic re-latch after a station is lost. The REST API returns the correct ' +
          'wind direction and station battery status for WS1001 and WS1300 stations.',
      },
      {
        title: 'Open Edition',
        detail:
          'One firmware image runs on both standard WeatherXM gateways and unlocked Open Edition gateways. An ' +
          'unlocked gateway shows "Location not Verified" instead of the green "Location Verified" tile.',
      },
      {
        title: 'More free memory',
        detail:
          'The display and OpenClaw buffers moved to external RAM, which raises the free internal memory the radio ' +
          'and network drivers depend on from about 15 KB to about 92 KB.',
      },
    ],
    upgradeNote:
      'This is a highly experimental preview. Do not install it on unattended production stations and expect ' +
      'breaking changes. You can return to the default release or to the legacy v0.6.2 from this page at any time.',
  },
  {
    family: 'weatherxm',
    version: '0.8.34',
    date: '2026-10-18',
    summary:
      'The Tri-Protocol gateway (WeatherXM + Meshtastic + MeshCore), now with far fewer flash writes and daily rain ' +
      'totals that survive restarts.',
    changes: [
      {
        title: 'Tri-Protocol gateway',
        detail:
          'WeatherXM cloud, app, rewards and OTA stay active while the paired station is also published as ' +
          'Meshtastic-compatible sensor telemetry and as MeshCore sensor-node telemetry. Mesh publishing is ' +
          'configurable and does not replace WeatherXM operation; local REST / Home Assistant access stays available.',
      },
      {
        title: 'Less flash wear',
        detail:
          'The daily rain total and the daily minimum and maximum are kept in memory that survives warm restarts, ' +
          'OTA updates and USB flashes, and are written to flash only at rare checkpoints (the midnight rollover, ' +
          'and at most every 6 hours when something changed). That cuts those flash writes by more than 98 %. ' +
          'Saving settings now writes only the values that changed, and switching tabs on the touchscreen no longer ' +
          'writes to flash.',
      },
      {
        title: 'Daily rain and extremes kept across restarts (from v0.8.29)',
        detail:
          'The daily rain total and daily extremes are tied to the paired station and the local day, and corrupted ' +
          'radio packets can no longer distort the rain rate. With an SD card, the 24-hour history is reloaded ' +
          'from the card at start-up.',
      },
      {
        title: 'Unformatted SD cards (from v0.8.30)',
        detail:
          'An unformatted or unsupported microSD card no longer crashes the gateway. The Web UI shows a warning ' +
          'and offers Format SD Card while the gateway keeps running.',
      },
      {
        title: 'Historical weather trends (from v0.8.31 and v0.8.33)',
        detail:
          'The history charts gain an hourly prevailing-wind ribbon, feels-like and dew-point series, summary ' +
          'badges, and a crosshair and zoom shared by all four charts. The SD card CSV viewer has the same charts.',
      },
      {
        title: 'Display units in sync (from v0.8.32)',
        detail:
          'Temperature, wind, precipitation and pressure units can be set from the Web UI or the touchscreen, and ' +
          'each follows the other immediately.',
      },
    ],
  },
  {
    family: 'weatherxm',
    version: '0.6.2',
    date: '2026-01-28',
    summary: 'The stock WeatherXM gateway firmware from before the Tri-Protocol mesh features, kept as a way back.',
    changes: [
      {
        title: 'WeatherXM gateway only',
        detail:
          'Runs the WG1200 as a WeatherXM gateway as it shipped in early 2026, without the Meshtastic and MeshCore ' +
          'publishing added in later releases.',
      },
      {
        title: 'WS1001 packets',
        detail: 'Fixes WS1001 station packets with a version other than 0x42 being ignored.',
      },
      {
        title: 'Going forward again',
        detail: 'You can install the latest Tri-Protocol release from this page at any time.',
      },
    ],
  },
  {
    family: 'meshtastic',
    version: '2.8.1-wxm',
    date: '2026-09-23',
    summary: 'Native Meshtastic v2.8.1 for the WG1200 with touchscreen navigation on the round TFT display.',
    changes: [
      {
        title: 'TFT telemetry dashboard',
        detail: 'A graphical status display and a station carousel on the 480×480 round screen, operated by touch.',
      },
      {
        title: 'Setup no longer hangs',
        detail: 'The initial setup and a user name change on the TFT no longer stop at "Rebooting…".',
      },
      {
        title: 'Safe switching between firmwares',
        detail:
          'Meshtastic is installed into the two OTA slots in turn and the stock WeatherXM factory image is left in ' +
          'place. Holding the button for 10 seconds returns the gateway to the WeatherXM firmware.',
      },
      {
        title: 'Factory reset keeps WeatherXM data',
        detail:
          'A Meshtastic factory reset wipes only the Meshtastic settings. Device calibration and station ' +
          'credentials are never erased.',
      },
      {
        title: 'Signed',
        detail: 'Signed with the WeatherXM Secure Boot V2 key, as the gateway requires.',
      },
    ],
  },
  {
    family: 'meshtastic',
    version: '2.8.1-standard',
    date: '2026-09-23',
    summary: 'The same Meshtastic v2.8.1 release with the standard Meshtastic screens, operated from the single green button.',
    changes: [
      {
        title: 'Single button navigation',
        detail: 'Screens are changed with the green button instead of by touch. Pick this build if you prefer the standard Meshtastic interface.',
      },
      {
        title: 'Same protections as the TFT build',
        detail:
          'The WeatherXM factory image, device calibration and station credentials are kept, a 10-second button hold ' +
          'returns to the WeatherXM firmware, and the image is Secure Boot V2 signed.',
      },
    ],
  },
];

/** The fields of a manifest firmware entry that the changelog needs. */
export interface Wg1200ManifestFirmware {
  version: string;
  category?: string;
  label?: string;
  experimental?: boolean;
}

/** Which firmware card a manifest entry belongs to (same rule as FirmwareCards.astro). */
export function wg1200FamilyOf(key: string, fw: Pick<Wg1200ManifestFirmware, 'category'>): Wg1200FirmwareFamily | null {
  if (fw.category === 'weatherxm' || key.startsWith('weatherxm')) return 'weatherxm';
  if (fw.category === 'meshtastic' || key.startsWith('meshtastic')) return 'meshtastic';
  return null;
}

export function wg1200ChangelogFor(
  family: Wg1200FirmwareFamily | null | undefined,
  version: string | null | undefined
): Wg1200ChangelogEntry | null {
  return WG1200_CHANGELOG.find((e) => e.family === family && e.version === version) ?? null;
}

/** Release notes for a manifest entry, or null when it has none. */
export function wg1200ChangelogForFirmware(key: string, fw: Wg1200ManifestFirmware): Wg1200ChangelogEntry | null {
  return wg1200ChangelogFor(wg1200FamilyOf(key, fw), fw.version);
}

/** Anchor of a release on /wg1200/changelog, e.g. "weatherxm-v0-8-34". */
export function wg1200ChangelogAnchor(entry: Pick<Wg1200ChangelogEntry, 'family' | 'version'>): string {
  return `${entry.family}-v${entry.version.replace(/[^0-9a-z]+/gi, '-')}`;
}

export type Wg1200ReleaseStatusKind = 'default' | 'experimental' | 'legacy' | 'variant' | 'earlier';

export interface Wg1200ReleaseStatus {
  kind: Wg1200ReleaseStatusKind;
  label: string;
}

/** The manifest entry that publishes a changelog entry, if any. */
export function wg1200PublishedFirmware<T extends Wg1200ManifestFirmware>(
  entry: Pick<Wg1200ChangelogEntry, 'family' | 'version'>,
  firmwares: Record<string, T>
): { key: string; fw: T } | null {
  for (const [key, fw] of Object.entries(firmwares)) {
    if (wg1200FamilyOf(key, fw) === entry.family && fw.version === entry.version) return { key, fw };
  }
  return null;
}

/**
 * Default / experimental / legacy / variant, from the published manifest: the `weatherxm` and `meshtastic` keys are
 * the builds each card selects by default, `experimental` (or an `_exp` key) marks a preview, and every other
 * WeatherXM build is an older stable one.
 */
export function wg1200ReleaseStatus(
  entry: Pick<Wg1200ChangelogEntry, 'family' | 'version'>,
  firmwares: Record<string, Wg1200ManifestFirmware>
): Wg1200ReleaseStatus {
  const published = wg1200PublishedFirmware(entry, firmwares);
  if (!published) return { kind: 'earlier', label: 'Earlier release' };
  const { key, fw } = published;
  if (fw.experimental === true || key.endsWith('_exp')) return { kind: 'experimental', label: 'Highly experimental · opt-in' };
  if (key === entry.family) return { kind: 'default', label: entry.family === 'weatherxm' ? 'Default release' : 'Default variant' };
  if (entry.family === 'weatherxm') return { kind: 'legacy', label: 'Legacy stable · opt-in' };
  return { kind: 'variant', label: 'Alternative variant' };
}

export interface Wg1200ReleaseNotesView {
  title: string;
  summary: string;
  changes: string[]; // change titles only; the details are on /wg1200/changelog
  upgradeNote: string | null;
  href: string;
}

/** What the firmware card of /wg1200 shows under the build picker for the selected build. */
export function wg1200ReleaseNotesView(
  key: string,
  fw: Wg1200ManifestFirmware,
  firmwares: Record<string, Wg1200ManifestFirmware>
): Wg1200ReleaseNotesView | null {
  const entry = wg1200ChangelogForFirmware(key, fw);
  if (!entry) return null;
  const status = wg1200ReleaseStatus(entry, firmwares);
  const suffix = status.kind === 'experimental' ? ' (highly experimental)' : status.kind === 'legacy' ? ' (legacy)' : '';
  return {
    title: `What's in v${fw.version}${suffix}`,
    summary: entry.summary,
    changes: entry.changes.map((c) => c.title),
    upgradeNote: entry.upgradeNote ? `Before you install: ${entry.upgradeNote}` : null,
    href: `/wg1200/changelog#${wg1200ChangelogAnchor(entry)}`,
  };
}
