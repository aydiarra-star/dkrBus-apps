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
  const keywordHits = Object.fromEntries(terms.map(term => [term, lower.split(term).length - 1]));
  const coordinatePairs = [...source.matchAll(/(-?\d{1,2}\.\d{3,})\s*[,;]\s*(-?\d{1,3}\.\d{3,})/g)]
    .slice(0, 20).map(m => ({ first: Number(m[1]), second: Number(m[2]) }));
  const visibleSignals = {
    zeroPositions: /0\s+position/i.test(source),
    reconnecting: /reconnexion/i.test(source),
    shareMyPosition: /partager ma position/i.test(source),
    offlinePositionQueue: /position.{0,80}en attente.{0,80}hors ligne/i.test(source),
  };
  return { title, scriptCount: scripts.length, scripts: scripts.slice(0, 20), frames, keywordHits, coordinatePairs, visibleSignals };
}

export function inspectPublicTrackingScript(script, baseUrl) {
  const source = String(script ?? '');
  const lower = source.toLowerCase();
  const terms = ['fetch','axios','gps','latitude','longitude','lat','lng','realtime','real-time','position','coordinates','supabase','firebase','websocket','vehicle','chaloupe','mock','demo','marker','map'];
  const keywordHits = Object.fromEntries(terms.map(term => [term, lower.split(term).length - 1]));
  const strings = [...source.matchAll(/["']([^"']{2,400})["']/g)].map(m => m[1]);
  const endpoints = [];
  for (const value of strings) {
    if (!/(\/api\/|https?:\/\/|wss?:\/\/|supabase\.co|firebaseio\.com)/i.test(value)) continue;
    try {
      const url = new URL(value, baseUrl);
      if (!['http:','https:','ws:','wss:'].includes(url.protocol)) continue;
      const clean = `${url.protocol}//${url.host}${url.pathname}`;
      if (!endpoints.includes(clean)) endpoints.push(clean);
    } catch {}
  }
  const supabaseUrls = [...source.matchAll(/https:\/\/[a-z0-9-]+\.supabase\.co/gi)].map(m => m[0]).filter((v, i, a) => a.indexOf(v) === i);
  const supabaseHosts = supabaseUrls.map(value => new URL(value).host);
  const supabaseClientInitCount = (lower.match(/createclient/g) ?? []).length;
  const supabaseKeyLikeCount = (source.match(/["'][A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}["']/g) ?? []).length;
  const supabaseTables = [...source.matchAll(/\.from\(["']([^"']+)["']\)/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i);
  const supabaseSelections = [...source.matchAll(/\.select\(["']([^"']+)["']/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i);
  const supabaseRpcNames = [...source.matchAll(/\.rpc\(["']([^"']+)["']/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i);
  const supabaseChannels = [...source.matchAll(/\.channel\(["']([^"']+)["']/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) === i);
  const tableSelections = Object.fromEntries(supabaseTables.map(table => {
    const index = source.indexOf(`.from("${table}")`) >= 0 ? source.indexOf(`.from("${table}")`) : source.indexOf(`.from('${table}')`);
    const tail = index >= 0 ? source.slice(index, index + 500) : '';
    const select = tail.match(/\.select\(["']([^"']+)["']/)?.[1] ?? null;
    return [table, select];
  }));
  return {
    bytes: Buffer.byteLength(source),
    keywordHits,
    endpoints: endpoints.slice(0, 50),
    supabaseUrls,
    supabaseHosts,
    supabaseClientInitCount,
    supabaseKeyLikeCount,
    supabaseTables,
    supabaseSelections,
    tableSelections,
    supabaseRpcNames,
    supabaseChannels,
  };
}
