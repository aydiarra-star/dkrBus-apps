export function inspectPublicTrackingHtml(html, finalUrl) {
  const source = String(html ?? '');
  const title = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() ?? null;
  const scripts = [...source.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m => {
    try { return new URL(m[1], finalUrl).href; } catch { return null; }
  }).filter(Boolean);
  const frames = [...source.matchAll(/<iframe[^>]+src=["']([^"']+)["']/gi)].map(m => {
    try { return new URL(m[1], finalUrl).href; } catch { return null; }
  }).filter(Boolean);
  const terms = ['gps','latitude','longitude','realtime','real-time','position','coordinates','mapbox','leaflet','maplibre','supabase','firebase','websocket','vehicle','chaloupe'];
  const lower = source.toLowerCase();
  const keywordHits = Object.fromEntries(terms.map(term => [term, (lower.match(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length]));
  const coordinatePairs = [...source.matchAll(/(-?\d{1,2}\.\d{3,})\s*[,;]\s*(-?\d{1,3}\.\d{3,})/g)]
    .slice(0, 20).map(m => ({ first: Number(m[1]), second: Number(m[2]) }));
  return { title, scriptCount: scripts.length, scripts: scripts.slice(0, 20), frames, keywordHits, coordinatePairs };
}
