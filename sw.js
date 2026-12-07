// Build sürümünü her yayın sonrası güncelleyin; SW değişmezse yeni sürüm alınmaz.
// Format: YYYYMMDD-Vxx-sss (sss: 001-999)
const CACHE_VERSION = '20261207-66-533';
const CACHE_NAME = `GLKOAI-${CACHE_VERSION}`;
const MEDIA_CACHE_NAME = `GLKOAI-MEDIA-${CACHE_VERSION}`;
// HTTP Range header pattern - video kısmi indirme (206 Partial Content) için
const RANGE_PATTERN = /bytes=(\d+)-(\d+)?/;
// Açılış videoları (~21 MB/dosya) kurulumda toplu indirilmez; aktif dile göre isteğe bağlı ve tekil yönetilir.
const INTRO_VIDEO_PATHS = new Set([
    '/assets/video/intro-tr.mp4',
    '/assets/video/intro-en.mp4'
]);
const CRITICAL_ASSETS = new Set([
    './index.html',
    './app.js?v=66.533',
    './health-report.js?v=66.530',
    './profile-page.js?v=66.533',
    './style.css?v=66.532'
]);
const ASSETS = [
    './',
    './index.html',
    './privacy.html',
    './app.js?v=66.533',
    './food-nutrients.js?v=66.498',
    './health-report.js?v=66.530',
    './alternative-report.js?v=66.482',
    './activity-energy.js?v=66.482',
    './activity-catalog.js?v=66.482',
    './activity-catalog-details.js?v=66.482',
    './duration-wheel.js?v=66.485',
    './profile-wizard.js?v=66.521',
    './profile-page.js?v=66.533',
    './profile-inputs.js?v=66.493',
    './body-tracker.js?v=66.520',
    './universal-wheel.js?v=66.485',
    './sleep-tracker.js?v=66.482',
    './medication-module.js?v=66.505',
    './medication-editor.js?v=66.505',
    './food-lists.js?v=66.506',
    './diet-plan.js?v=66.501',
    './food-lists/turkey.json?v=7',
    './food-lists/uk.json?v=7',
    './food-lists/germany.json?v=7',
    './food-lists/france.json?v=7',
    './food-lists/italy.json?v=7',
    './food-lists/india.json?v=7',
    './food-lists/mexico.json?v=7',
    './food-lists/japan.json?v=7',
    './food-lists/china.json?v=7',
    './food-lists/thailand.json?v=7',
    './food-lists/mediterranean.json?v=5',
    './food-lists/vegetarian.json?v=5',
    './food-lists/vegan.json?v=5',
    './food-lists/dash.json?v=1',
    './food-lists/keto.json?v=1',
    './food-lists/paleo.json?v=1',
    './food-lists/low_carb.json?v=1',
    './food-lists/low_fat.json?v=1',
    './food-lists/high_protein.json?v=1',
    './custom-cuisine.js',
    './language-test.js?v=66.532',
    './app-utils.js?v=66.482',
    './language.js',
    './style.css?v=66.532',
    './yemekler.js',
    './guide_content.js?v=66.532',
    './guide-en.js?v=66.513',
    './manifest.json',
    './assets/img/kklogo.png',
    // 5 adımlı şeffaf (alpha kanallı) WebP bilgilendirme görselleri
    './assets/img/001.webp',
    './assets/img/002TR.webp',
    './assets/img/002EN.webp',
    './assets/img/003TR.webp',
    './assets/img/003EN.webp',
    './assets/img/004TR.webp',
    './assets/img/004EN.webp',
    './assets/img/005TR.webp',
    './assets/img/005EN.webp',
    './icon-192.png',
    './icon-512.png',
    // Yerel kütüphaneler (CDN kaldırıldı)
    './assets/libs/tailwindcss.js',
    './assets/libs/chart.js',
    './assets/libs/chartjs-adapter-date-fns.bundle.min.js',
    './assets/libs/hammer.min.js',
    './assets/libs/chartjs-plugin-zoom.min.js',
    './assets/libs/pdfmake.min.js',
    './assets/libs/vfs_fonts.js',
    './assets/libs/pdf.min.mjs',
    './assets/libs/pdf.worker.min.mjs',
    './assets/libs/marked.min.js',
    './assets/libs/sortable.min.js',
    './assets/libs/phosphor/ph-regular.css',
    './assets/libs/phosphor/ph-thin.css',
    './assets/libs/phosphor/ph-light.css',
    './assets/libs/phosphor/ph-bold.css',
    './assets/libs/phosphor/ph-fill.css',
    './assets/libs/phosphor/ph-duotone.css',
    // Font dosyaları
    './assets/libs/inter.css',
    './assets/libs/fonts/inter-400.ttf',
    './assets/libs/fonts/inter-500.ttf',
    './assets/libs/fonts/inter-600.ttf',
    './assets/libs/fonts/inter-700.ttf',
    './assets/libs/fonts/inter-800.ttf',
    './assets/libs/fonts/inter-900.ttf',
    './assets/libs/phosphor/phosphor.woff2',
    './assets/libs/phosphor/phosphor-thin.woff2',
    './assets/libs/phosphor/phosphor-light.woff2',
    './assets/libs/phosphor/phosphor-bold.woff2',
    './assets/libs/phosphor/phosphor-fill.woff2',
    './assets/libs/phosphor/phosphor-duotone.woff2',
    './favicon.ico'
];

function isIntroVideoPath(pathname) {
    for (const suffix of INTRO_VIDEO_PATHS) {
        if (pathname.endsWith(suffix)) return true;
    }
    return false;
}

// Kurulum: Dosyaları önbelleğe al; yalnızca ilk kurulumda bekletmeden aktif ol.
// Mevcut bir sürüm varken yeni sürüm kullanıcı onayıyla (SKIP_WAITING) aktif olur.
self.addEventListener('install', (event) => {
    if (!self.registration || !self.registration.active) {
        self.skipWaiting();
    }
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.all(
                ASSETS.map((url) =>
                    fetch(new Request(url, { cache: 'reload' }))
                        .then((resp) => {
                            if (resp && resp.status === 200 && !resp.redirected) {
                                return cache.put(url, resp);
                            }
                            if (CRITICAL_ASSETS.has(url)) {
                                throw new Error(`Critical asset precache failed (${resp ? resp.status : 'no-response'}): ${url}`);
                            }
                        })
                        .catch((err) => {
                            if (CRITICAL_ASSETS.has(url)) throw err;
                        })
                )
            )
        )
    );
});

// Aktifleştirme: Eski uygulama ve medya önbelleklerini temizle, kontrolü ele al
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.map((key) => {
                if (key.startsWith('GLKOAI-') && key !== CACHE_NAME && key !== MEDIA_CACHE_NAME) {
                    return caches.delete(key);
                }
            })
        )).then(async () => {
            await self.clients.claim();
            // Aktif olunca cache adını tüm istemcilere bildir
            const allClients = await self.clients.matchAll({ includeUncontrolled: true });
            allClients.forEach(client => client.postMessage({ cacheName: CACHE_NAME }));
        })
    );
});

// Uygulama isteyince cache adını gönder veya kullanıcı onaylı güncellemeyi uygula
self.addEventListener('message', (event) => {
    const data = event.data || {};
    if (data.type === 'get-cache-name' && event.source) {
        event.source.postMessage({ cacheName: CACHE_NAME });
    } else if (data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Fetch: İnternet yoksa önbellekten getir
self.addEventListener('fetch', (event) => {
    let reqUrl;
    try {
        reqUrl = new URL(event.request.url);
    } catch (_) {
        return;
    }
    const pathname = reqUrl.pathname.toLowerCase();

    // ZIP ve PDF indirmelerini önbelleğe alma; doğrudan sunucudan indir
    if (pathname.includes('/downloads/') || pathname.endsWith('.zip') || pathname.endsWith('.pdf')) {
        return;
    }

    // Sayfa geçişleri için (yönlendirmeleri bozmadan ağdan al, çevrimdışında önbelleğe düş)
    if (event.request.mode === 'navigate') {
        const isMainIndex = pathname === '/' || pathname.endsWith('/index.html') || pathname.endsWith('/');
        event.respondWith(
            fetch(event.request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200 && !networkResponse.redirected && networkResponse.type === 'basic') {
                        const copy = networkResponse.clone();
                        const cacheKey = isMainIndex ? './index.html' : event.request;
                        caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy)).catch(() => {});
                    }
                    return networkResponse;
                })
                .catch(async () => {
                    const direct = await caches.match(event.request, { cacheName: CACHE_NAME });
                    if (direct) return direct;
                    const fallback = await caches.match('./index.html', { cacheName: CACHE_NAME });
                    if (fallback) return fallback;
                    return new Response('', { status: 503, statusText: 'Offline' });
                })
        );
        return;
    }

    // 2. AÇILIŞ VİDEOSU VE MP4 AKIŞ OPTİMİZASYONU (intro-tr.mp4 / intro-en.mp4)
    // - Kurulumda toplu indirme yapılmaz (~42 MB ağ yükü önlenir).
    // - HTTP Range (206 Partial Content) doğrudan desteklenir.
    // - Yalnızca tam 200 yanıtı gelirse tekil aktif dil videosu MEDIA_CACHE_NAME içinde saklanır.
    if (pathname.endsWith('.mp4')) {
        event.respondWith((async () => {
            const rangeHeader = event.request.headers.get('range');
            const mediaCache = await caches.open(MEDIA_CACHE_NAME);
            const canonicalKey = reqUrl.origin + reqUrl.pathname;
            const cached = await mediaCache.match(canonicalKey);

            if (rangeHeader && cached) {
                const fullBuf = await cached.arrayBuffer();
                const size = fullBuf.byteLength;
                const bytes = RANGE_PATTERN.exec(rangeHeader);
                if (bytes && size > 0) {
                    const start = Number(bytes[1]);
                    const end = bytes[2] ? Math.min(Number(bytes[2]), size - 1) : size - 1;
                    if (start <= end && start < size) {
                        const chunk = fullBuf.slice(start, end + 1);
                        return new Response(chunk, {
                            status: 206,
                            statusText: 'Partial Content',
                            headers: {
                                'Accept-Ranges': 'bytes',
                                'Content-Range': `bytes ${start}-${end}/${size}`,
                                'Content-Length': String(chunk.byteLength),
                                'Content-Type': cached.headers.get('content-type') || 'video/mp4'
                            }
                        });
                    }
                }
            }

            if (cached && !rangeHeader) return cached;

            try {
                const networkResponse = await fetch(event.request);
                // Yalnızca tam 200 MP4 yanıtını önbelleğe al; diğer dilin videosunu temizleyerek depolamayı hafif tut
                if (networkResponse && networkResponse.status === 200 && !networkResponse.redirected && event.request.method === 'GET') {
                    const copy = networkResponse.clone();
                    if (isIntroVideoPath(pathname)) {
                        mediaCache.keys().then((existingKeys) => Promise.all(
                            existingKeys.map((k) => {
                                if (k.url !== canonicalKey) return mediaCache.delete(k);
                            })
                        )).then(() => mediaCache.put(canonicalKey, copy)).catch(() => {});
                    } else {
                        mediaCache.put(canonicalKey, copy).catch(() => {});
                    }
                }
                return networkResponse;
            } catch (_) {
                if (cached) return cached;
                return new Response('', { status: 503, statusText: 'Offline' });
            }
        })());
        return;
    }

    // 3. DİĞER DOSYALAR (Dinamik Cache-First Strateji)
    // Önbellekte varsa kullan, yoksa ağdan çek ve cache'le (güvenlik filtreli)
    event.respondWith(
        caches.match(event.request, { cacheName: CACHE_NAME }).then((response) => {
            if (response) return response;

            return fetch(event.request)
                .then((networkResponse) => {
                    if (
                        !networkResponse ||
                        networkResponse.status !== 200 ||
                        event.request.method !== 'GET' ||
                        (reqUrl.protocol !== 'http:' && reqUrl.protocol !== 'https:')
                    ) {
                        return networkResponse;
                    }

                    const responseToCache = networkResponse.clone();
                    return caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache).catch(() => {});
                        return networkResponse;
                    });
                })
                .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
        })
    );
});
