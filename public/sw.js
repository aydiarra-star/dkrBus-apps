// Service worker de Dakar Bus.
// La version change à chaque évolution de stratégie ; l'activation supprime
// les anciens caches afin qu'une copie obsolète ne puisse pas reprendre la main.
// v9 corrige le périmètre des navigations et renouvelle les chemins du shell.
// v8 bornait les entrées mais interceptait toutes les navigations du périmètre.

/* policy:start */
const CACHE_NAME = 'dakar-bus-shell-v9'
const MAX_CACHE_ENTRIES = 48
const SHELL_SUFFIXES = ['manifest.webmanifest', 'icons/icon.svg']

function isApiPath(pathname) {
  return /\/api(\/|$)/.test(pathname)
}

function isShellPath(pathname, basePath) {
  const base = basePath.endsWith('/') ? basePath : `${basePath}/`
  if (pathname === base || pathname === base.slice(0, -1)) return true
  return SHELL_SUFFIXES.some((suffix) => pathname === `${base}${suffix}`)
}

function keysToEvict(keys, maxEntries, isProtected) {
  if (!Number.isFinite(maxEntries) || maxEntries < 1) return []
  const list = Array.from(keys)
  const protectedCount = list.filter(isProtected).length
  const overflow = list.length - Math.max(maxEntries, protectedCount)
  if (overflow <= 0) return []
  return list.filter((key) => !isProtected(key)).slice(0, overflow)
}

/* policy:end */

const BASE_PATH = new URL('.', self.location.href).pathname
const APP_SHELL = [BASE_PATH, ...SHELL_SUFFIXES.map((suffix) => BASE_PATH + suffix)]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('dakar-bus-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  )
})

async function remember(request, response) {
  const cache = await caches.open(CACHE_NAME)
  await cache.put(request, response)
  const keys = await cache.keys()
  const doomed = keysToEvict(keys, MAX_CACHE_ENTRIES, (cached) => {
    try {
      return isShellPath(new URL(cached.url).pathname, BASE_PATH)
    } catch {
      return false
    }
  })
  await Promise.all(doomed.map((cached) => cache.delete(cached)))
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || request.cache === 'no-store') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin || isApiPath(url.pathname)) return

  if (request.mode === 'navigate') {
    // Ne jamais détourner les autres pages du site : seul l'accueil de Dakar Bus
    // bénéficie du mode hors ligne. Les chemins inconnus restent au navigateur.
    if (!isShellPath(url.pathname, BASE_PATH)) return

    event.respondWith(
      fetch(request).then(async (response) => {
        if (!response.ok) return (await caches.match(BASE_PATH)) || response
        void remember(BASE_PATH, response.clone()).catch(() => {})
        return response
      }).catch(async () => (await caches.match(BASE_PATH)) || Response.error()),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) =>
      cached || fetch(request).then(async (response) => {
        if (response.ok && response.type === 'basic') void remember(request, response.clone()).catch(() => {})
        return response
      }),
    ),
  )
})
