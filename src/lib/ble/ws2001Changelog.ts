/**
 * WS2001 (H2) firmware release notes, newest first. Shown on /ws2001/changelog and, for the version picked under
 * "Other versions", in the firmware panel of /ws2001.
 *
 * Every release in public/firmware/ws2001/manifest.json needs an entry here (a test checks it). Whether a release is
 * the default or opt-in comes from the manifest ("latest", latest_pinned), not from this file.
 */

export interface Ws2001ChangelogEntry {
  version: string; // "5.1", as in the manifest
  date: string; // build date, YYYY-MM-DD
  summary: string; // one sentence: what the release is for
  changes: { title: string; detail: string; links?: { label: string; href: string }[] }[];
  upgradeNote?: string; // what to do before or after installing it
}

export const WS2001_CHANGELOG: Ws2001ChangelogEntry[] = [
  {
    version: '5.3',
    date: '2026-11-29',
    summary:
      'Adds low-battery energy save (3× LoRaWAN uplink interval), the optional Bluetooth weather beacon, and stability fixes.',
    changes: [
      {
        title: 'Low-battery energy save',
        detail:
          'When the battery is low (VDD below 3.1 V or the sensor head low-battery flag for 3 consecutive 12-second ' +
          'readings), the station automatically triples its LoRaWAN uplink interval (e.g. 3 min → 9 min on WeatherXM, ' +
          '5 min → 15 min on a custom network) and resizes the sensor averaging window to match (45 or 75 samples, ' +
          'up to 255). Normal cadence resumes once voltage stays at or above 3.2 V with the battery flag clear for 10 ' +
          'consecutive readings (~2 min). AT+INTERVAL keeps its configured value, and the Bluetooth beacon keeps its ' +
          'own period (the carried weather frame renews at the longer interval and its stale bit follows it).',
      },
      {
        title: 'Bluetooth weather beacon',
        detail:
          'The station can broadcast its weather data over Bluetooth Low Energy so nearby phones, gateways, or Home ' +
          'Assistant / ESPHome / Shelly receivers (via BTHome v2) can read it without pairing. Off by default; turn ' +
          'it on from the live Bluetooth beacon page or with AT+BEACON. Includes the LoRaWAN weather frame, BTHome ' +
          'v2 live readings, an info packet for sleeping listeners, configurable TX power up to +8 dBm, and optional ' +
          'Coded PHY long-range mode.',
        links: [
          { label: 'Live Bluetooth beacon', href: '/ws2001/beacon' },
          { label: 'Beacon reference & decoders', href: '/ws2001/beacon/reference' },
        ],
      },
      {
        title: 'Reliability & stability hardening',
        detail:
          'Fixes watchdog resets with some Bluetooth beacon settings, fixes uptime and beacon timing after 49 days ' +
          'without a restart (including across RTC counter wraps), hardens sensor window averaging (bright-sunlight ' +
          'lux sum, 255-sample cache loops, rain-total persistence on flash errors), and closes AT and BLE console ' +
          'command buffer bounds issues.',
      },
      {
        title: 'Payload formats unchanged',
        detail:
          'LoRaWAN uplinks, both network profiles and the 20-byte Open Edition / 24-byte WeatherXM payload formats ' +
          'are the same as in V5.1. While energy save is active, the low-battery flag is set and the WeatherXM frame ' +
          'reports the active interval (e.g. 9 min, up to 127) and sample count (45).',
      },
    ],
  },
  {
    version: '5.1',
    date: '2026-10-22',
    summary: 'Adds how steady the wind direction was to the Open Edition uplink.',
    changes: [
      {
        title: 'Wind direction variability',
        detail:
          'The Open Edition weather frame grows from 16 to 20 bytes. Next to the mean direction it now carries the ' +
          'spread of the direction (σθ, in degrees), the range the wind actually blew from (the narrowest arc ' +
          'holding 90 % of the 12-second readings) and the direction of the strongest gust. A mean alone can hide ' +
          'wind that switches between two directions; these values show it.',
      },
      {
        title: 'Mean direction unchanged',
        detail:
          'The mean wind direction is computed as in V4.10: the vector mean of the 12-second readings at 0.5 m/s ' +
          'or more. The WeatherXM network frame is unchanged.',
      },
      {
        title: 'Not available in calm air',
        detail:
          'The spread and range need at least 5 readings at 0.5 m/s or more in the interval; otherwise they decode ' +
          'as null. The gust direction needs a gust of at least 0.5 m/s.',
      },
      {
        title: 'Airtime',
        detail:
          'A 20-byte uplink takes about 72 ms at SF7, against 67 ms for the 16-byte frame: about 21 s a day at a ' +
          '5-minute interval, within The Things Network\'s 30 s fair-use limit. Both stay within the EU868 1 % duty ' +
          'cycle at a 3-minute interval.',
      },
      {
        title: 'Version number',
        detail: 'V5.0 is skipped: V4.10 already uses update number 50, so the release after it is V5.1 (51).',
      },
    ],
    upgradeNote:
      'On your own network, install the latest payload decoder before updating: it reads both the 16-byte (V4.10) and ' +
      'the 20-byte (V5.1) frame, while decoders from before V5.1 reject the longer frame.',
  },
  {
    version: '4.10',
    date: '2026-08-04',
    summary: 'Fixes pressure readings after a sensor restart and keeps the rain total across restarts.',
    changes: [
      {
        title: 'Pressure',
        detail:
          'For about 30 seconds after the sensor head restarts, its barometer reports 0 hPa. Those readings are now ' +
          'left out of the interval average; before, they pulled the reported pressure down, in the worst case to ' +
          'about half of the real value.',
      },
      {
        title: 'Rain total kept across restarts',
        detail:
          'The rain total is saved before every planned restart (the end of a Bluetooth session, a short button ' +
          'press, a restart command or downlink), not only every 3 minutes, so rain counted just before a restart ' +
          'is no longer lost.',
      },
      {
        title: 'Rain total recovery',
        detail:
          'After a sensor read error the rain total recovers instead of staying invalid, and a factory reset now ' +
          'clears it completely.',
      },
      {
        title: 'Payload',
        detail: 'Same 16-byte Open Edition frame as V4.9 on your own network; the payload decoder reports a pressure of 0 as null.',
      },
    ],
  },
];

export function ws2001ChangelogFor(version: string | null | undefined): Ws2001ChangelogEntry | null {
  return WS2001_CHANGELOG.find((e) => e.version === version) ?? null;
}
