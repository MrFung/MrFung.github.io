import { SUPPORTED_LOCALES, localizedPath } from '../i18n/languages.mjs';
import { FUGA_CAMP_PAGES } from '../content/fugaCamp.mjs';
import { TRAIL_TOOLS, TRAIL_TOOLS_INDEX_PATH } from '../content/trailTools.mjs';

const routePaths = ['/', '/apps/', '/about/', '/writing/', '/writing/self-introduction/', '/writing/monster-sun-station-design/', '/writing/kmp-three-platform-performance/', '/writing/feng-hua-xue-yue/', '/writing/autumn/', '/writing/solo-journey/', '/writing/nian/', '/writing/nan-qi/', '/writing/snow-full-tower/', '/billloopr/', '/billloopr/privacy/', '/billloopr/support/', '/rosterslate/', '/rosterslate/privacy/', '/rosterslate/support/'];

export function GET() {
  const body = [...routePaths, TRAIL_TOOLS_INDEX_PATH, ...FUGA_CAMP_PAGES.map(page => page.path), ...TRAIL_TOOLS.map(tool => tool.path)]
    .flatMap((path) => SUPPORTED_LOCALES.map((locale) => `https://www.mrfung.cn${localizedPath(locale, path)}`))
    .join('\n');
  return new Response(`${body}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
