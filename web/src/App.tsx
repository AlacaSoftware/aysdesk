import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { SiteFooter, SiteHeader, type ThemePreference } from './components/ui';
import routeMetaList from './seo/routeMeta.json';

type RouteKey =
  | 'landing'
  | 'products'
  | 'aysdesk'
  | 'downloads'
  | 'connect'
  | 'faq'
  | 'guide'
  | 'about'
  | 'contact'
  | 'styleguide'
  | 'pro-promo'
  | 'pro-connect'
  | 'download'
  | 'builder'
  | 'not-found';

interface ServerStatus {
  publicKey: string;
  githubRepoUrl: string;
  hasTemplateExe: boolean;
  templateExeSizeBytes?: number;
  latestVersion?: string;
  adminPort?: number;
}

interface RouteMetaItem {
  key: Exclude<RouteKey, 'not-found'>;
  path: string;
  title: string;
  description: string;
  robots?: string;
}

const ROUTE_META_MAP = Object.fromEntries(
  (routeMetaList as RouteMetaItem[]).map((item) => [item.key, item]),
) as Record<Exclude<RouteKey, 'not-found'>, RouteMetaItem>;

const NOT_FOUND_META = {
  path: '/404',
  title: 'Sayfa Bulunamadı (404) — AysDesk | Alaca Yazılım',
  description: 'Aradığınız sayfa AysDesk üzerinde bulunamadı.',
  robots: 'noindex, nofollow',
};

// Lazy route loaders (hover/focus prefetch ile önceden yüklenir)
const loadLanding = () => import('./components/LandingPage').then((m) => ({ default: m.LandingPage }));
const loadProducts = () =>
  import('./components/ProductsOverviewPage').then((m) => ({ default: m.ProductsOverviewPage }));
const loadAysDesk = () =>
  import('./components/AysDeskProductPage').then((m) => ({ default: m.AysDeskProductPage }));
const loadDownloads = () =>
  import('./components/DownloadsStorePage').then((m) => ({ default: m.DownloadsStorePage }));
const loadConnect = () => import('./components/WebViewerTab').then((m) => ({ default: m.WebViewerTab }));
const loadFaq = () => import('./components/FaqPage').then((m) => ({ default: m.FaqPage }));
const loadGuide = () => import('./components/GuidePage').then((m) => ({ default: m.GuidePage }));
const loadAbout = () => import('./components/AboutPage').then((m) => ({ default: m.AboutPage }));
const loadContact = () => import('./components/ContactPage').then((m) => ({ default: m.ContactPage }));
const loadStyleGuide = () =>
  import('./components/StyleGuidePage').then((m) => ({ default: m.StyleGuidePage }));
const loadProPromo = () => import('./components/ProPromoPage').then((m) => ({ default: m.ProPromoPage }));
const loadProConnect = () =>
  import('./components/ProWorkspacePage').then((m) => ({ default: m.ProWorkspacePage }));
const loadServer = () =>
  import('./components/DownloadSelfHostTab').then((m) => ({ default: m.DownloadSelfHostTab }));
const loadBuilder = () =>
  import('./components/CustomBuilderTab').then((m) => ({ default: m.CustomBuilderTab }));
const loadEnroll = () =>
  import('./components/EnrollDownloadPage').then((m) => ({ default: m.EnrollDownloadPage }));
const loadNotFound = () => import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }));

const LandingPage = lazy(loadLanding);
const ProductsOverviewPage = lazy(loadProducts);
const AysDeskProductPage = lazy(loadAysDesk);
const DownloadsStorePage = lazy(loadDownloads);
const WebViewerTab = lazy(loadConnect);
const FaqPage = lazy(loadFaq);
const GuidePage = lazy(loadGuide);
const AboutPage = lazy(loadAbout);
const ContactPage = lazy(loadContact);
const StyleGuidePage = lazy(loadStyleGuide);
const ProPromoPage = lazy(loadProPromo);
const ProWorkspacePage = lazy(loadProConnect);
const DownloadSelfHostTab = lazy(loadServer);
const CustomBuilderTab = lazy(loadBuilder);
const EnrollDownloadPage = lazy(loadEnroll);
const NotFoundPage = lazy(loadNotFound);

const ROUTE_PREFETCHERS: Partial<Record<RouteKey, () => Promise<unknown>>> = {
  landing: loadLanding,
  products: loadProducts,
  aysdesk: loadAysDesk,
  downloads: loadDownloads,
  connect: loadConnect,
  faq: loadFaq,
  guide: loadGuide,
  about: loadAbout,
  contact: loadContact,
  styleguide: loadStyleGuide,
  'pro-promo': loadProPromo,
  'pro-connect': loadProConnect,
  download: loadServer,
  builder: loadBuilder,
};

const prefetchedKeys = new Set<RouteKey>();

function resolveRouteFromPath(rawPathname: string, rawSearch = ''): RouteKey {
  const path = (rawPathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(rawSearch);
  if (path === '/') {
    if (params.has('id') || params.has('connect')) return 'connect';
    return 'landing';
  }
  if (/^\/pro\/(connect|portal|console)$/.test(path)) return 'pro-connect';
  if (path === '/pro') return 'pro-promo';
  if (path === '/products' || path === '/urunler') return 'products';
  if (path === '/downloads' || path === '/store' || path === '/indir') return 'downloads';
  if (path === '/aysdesk') return 'aysdesk';
  if (path === '/faq' || path === '/sss') return 'faq';
  if (path === '/guide' || path === '/kullanim' || path === '/nasil-kullanilir') return 'guide';
  if (path === '/about' || path === '/hakkimizda') return 'about';
  if (path === '/contact' || path === '/iletisim') return 'contact';
  if (path === '/styleguide' || path === '/stil-rehberi') return 'styleguide';
  if (path === '/connect' || path === '/baglan') return 'connect';
  if (path === '/server' || path === '/sunucu' || path === '/self-host' || path === '/download')
    return 'download';
  if (path === '/custom' || path === '/ozel-marka' || path === '/builder') return 'builder';
  return 'not-found';
}

function resolveRouteFromLocation(): RouteKey {
  return resolveRouteFromPath(window.location.pathname, window.location.search);
}

function prefetchRoutePath(target: string) {
  if (!target || !target.startsWith('/')) return;
  const [cleanPath] = target.split('#');
  const [pathOnly, query = ''] = cleanPath.split('?');
  const key = resolveRouteFromPath(pathOnly, query);
  if (prefetchedKeys.has(key)) return;
  const loader = ROUTE_PREFETCHERS[key];
  if (loader) {
    prefetchedKeys.add(key);
    void loader().catch(() => {
      prefetchedKeys.delete(key);
    });
  }
}

function getActiveNavPath(route: RouteKey): string {
  switch (route) {
    case 'products':
      return '/products';
    case 'aysdesk':
      return '/aysdesk';
    case 'pro-promo':
      return '/pro';
    case 'download':
      return '/server';
    case 'builder':
      return '/custom';
    case 'downloads':
      return '/downloads';
    case 'connect':
      return '/connect';
    case 'faq':
      return '/faq';
    case 'guide':
      return '/guide';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'styleguide':
      return '/styleguide';
    default:
      return '';
  }
}

function updateDocumentHead(route: RouteKey, version: string) {
  const meta = route === 'not-found' ? NOT_FOUND_META : ROUTE_META_MAP[route];
  document.title = meta.title;
  const canonicalUrl = `https://aysdesk.com${meta.path}`;
  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };
  setMeta('meta[name="description"]', 'name', 'description', meta.description);
  setMeta('meta[name="robots"]', 'name', 'robots', meta.robots || 'index, follow');
  setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const ldScript = document.querySelector<HTMLScriptElement>(
    'script[type="application/ld+json"]:not(#aysdesk-faq-jsonld)',
  );
  if (ldScript && ldScript.textContent) {
    try {
      const ld = JSON.parse(ldScript.textContent) as Record<string, unknown>;
      if (ld.softwareVersion !== version) {
        ld.softwareVersion = version;
        ldScript.textContent = JSON.stringify(ld);
      }
    } catch {
      // ignore invalid json-ld
    }
  }
}

const RouteFallback: React.FC = () => (
  <div className="ds-route-placeholder" aria-busy="true" />
);

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [route, setRoute] = useState<RouteKey>(resolveRouteFromLocation);
  const [proConnectReq, setProConnectReq] = useState<{ id: string; pass?: string; pro?: boolean } | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('aysdesk_theme_pref');
      if (saved === 'light') return 'light';
    } catch {
      // ignore storage errors
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-ds-theme', themePreference);
    root.classList.toggle('dark', themePreference === 'dark');
    try {
      localStorage.setItem('aysdesk_theme_pref', themePreference);
    } catch {
      // ignore
    }
  }, [themePreference]);

  const effectiveVersion = serverStatus?.latestVersion || __APP_VERSION__;
  const hasTemplateExe = serverStatus ? serverStatus.hasTemplateExe : undefined;

  const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const defaultServerUrl = `${wsProto}//${window.location.host}`;

  const navigateTo = useCallback(
    (target: string) => {
      const [rawPathAndQuery, hashPart] = target.split('#');
      const [rawPath, rawQuery = ''] = (rawPathAndQuery || '/').split('?');
      const cleanPath = rawPath || '/';
      const currentPathNorm = window.location.pathname || '/';
      const samePath = currentPathNorm === cleanPath && window.location.search === (rawQuery ? `?${rawQuery}` : '');

      if (window.location.pathname + window.location.search + window.location.hash !== target) {
        window.history.pushState({}, '', target);
      }

      const nextRoute = resolveRouteFromPath(cleanPath, rawQuery);
      // Başlık ve meta etiketlerini içerik render edilmeden önce güncelle
      updateDocumentHead(nextRoute, effectiveVersion);

      if (hashPart && samePath) {
        const el = document.getElementById(hashPart);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      // Yeni sayfa geçişinde render öncesi senkron en üste al (eski scroll konumu flaşını önler)
      if (!samePath) {
        window.scrollTo(0, 0);
      }

      setPathname(cleanPath);
      setRoute(nextRoute);

      if (hashPart) {
        window.requestAnimationFrame(() => {
          document.getElementById(hashPart)?.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    },
    [effectiveVersion],
  );

  // Tarayıcı Geri/İleri düğmesi: tarayıcı scroll konumunu bozmadan rotayı güncelle
  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteFromLocation();
      updateDocumentHead(next, effectiveVersion);
      setPathname(window.location.pathname);
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [effectiveVersion]);

  useEffect(() => {
    updateDocumentHead(route, effectiveVersion);
  }, [route, effectiveVersion]);

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((data) => setServerStatus(data))
      .catch(() => {});
  }, []);

  // İlk boyamadan sonra sık kullanılan rotaları arka planda sessizce ön-yükle
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ['/products', '/aysdesk', '/pro', '/downloads', '/faq'].forEach(prefetchRoutePath);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const enrollMatch = pathname.match(/^\/d\/([A-Za-z0-9]{4,24})\/?$/);

  if (enrollMatch) {
    return (
      <div className="ds-root" data-ds-theme={themePreference}>
        <Suspense fallback={<RouteFallback />}>
          <EnrollDownloadPage code={enrollMatch[1]} />
        </Suspense>
      </div>
    );
  }

  if (route === 'pro-connect') {
    return (
      <div
        className="ds-root"
        data-ds-theme={themePreference}
        style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
      >
        <Suspense fallback={<RouteFallback />}>
          <ProWorkspacePage
            latestVersion={effectiveVersion}
            hasTemplateExe={hasTemplateExe}
            onGoHome={() => navigateTo('/')}
            onConnect={(id, pass) => {
              const clean = id.replace(/\D/g, '');
              if (clean.length === 9) {
                try {
                  localStorage.setItem(
                    `aysdesk_handoff_${clean}`,
                    JSON.stringify({ pass: pass || '', pro: true, exp: Date.now() + 20_000 }),
                  );
                } catch {
                  // ignore
                }
              }
              const targetUrl = `/connect?id=${encodeURIComponent(clean)}&auto=1&pro=1`;
              const opened = window.open(targetUrl, '_blank');
              if (!opened) {
                setProConnectReq({ id: clean, pass, pro: true });
                navigateTo('/connect');
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  // Hero/üst kartta birincil dolu buton olan sayfalarda Header CTA'sı ikincil kalır (viewport başına en fazla 1 dolu buton)
  const headerCtaVariant =
    route === 'products' ||
    route === 'faq' ||
    route === 'guide' ||
    route === 'about' ||
    route === 'contact' ||
    route === 'styleguide'
      ? 'primary'
      : 'secondary';

  return (
    <div
      className="ds-root"
      data-ds-theme={themePreference}
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      <SiteHeader
        currentPath={getActiveNavPath(route)}
        onNavigate={navigateTo}
        onPrefetch={prefetchRoutePath}
        ctaVariant={headerCtaVariant}
      />

      <main style={{ flex: '1 1 auto', width: '100%' }}>
        <Suspense fallback={<RouteFallback />}>
          {route === 'landing' && <LandingPage onNavigate={navigateTo} />}
          {route === 'products' && <ProductsOverviewPage onNavigate={navigateTo} />}
          {route === 'downloads' && (
            <DownloadsStorePage
              latestVersion={effectiveVersion}
              githubRepoUrl={serverStatus?.githubRepoUrl}
              hasTemplateExe={hasTemplateExe}
              templateExeSizeBytes={serverStatus?.templateExeSizeBytes}
              onNavigate={navigateTo}
            />
          )}
          {route === 'aysdesk' && (
            <AysDeskProductPage
              latestVersion={effectiveVersion}
              hasTemplateExe={hasTemplateExe}
              onNavigate={navigateTo}
            />
          )}
          {route === 'faq' && <FaqPage onNavigate={navigateTo} />}
          {route === 'guide' && <GuidePage onNavigate={navigateTo} />}
          {route === 'about' && <AboutPage onNavigate={navigateTo} />}
          {route === 'contact' && <ContactPage onNavigate={navigateTo} />}
          {route === 'styleguide' && <StyleGuidePage onNavigate={navigateTo} />}
          {route === 'connect' && (
            <WebViewerTab
              serverUrl={defaultServerUrl}
              initialTargetId={proConnectReq?.id}
              initialPassword={proConnectReq?.pass}
              initialIsPro={Boolean(proConnectReq?.pro)}
              autoConnect={Boolean(proConnectReq)}
              onAutoConnectConsumed={() => setProConnectReq(null)}
            />
          )}
          {route === 'pro-promo' && (
            <ProPromoPage
              latestVersion={effectiveVersion}
              hasTemplateExe={hasTemplateExe}
              onNavigate={navigateTo}
            />
          )}
          {route === 'download' && (
            <DownloadSelfHostTab
              serverStatus={serverStatus}
              onGoCustomBuilder={() => navigateTo('/custom')}
              onNavigate={navigateTo}
            />
          )}
          {route === 'builder' && (
            <CustomBuilderTab
              defaultServerUrl={defaultServerUrl}
              defaultPublicKey={serverStatus?.publicKey || ''}
              hasTemplateExe={Boolean(serverStatus?.hasTemplateExe)}
              latestVersion={effectiveVersion}
              onNavigate={navigateTo}
            />
          )}
          {route === 'not-found' && <NotFoundPage pathname={pathname} onNavigate={navigateTo} />}
        </Suspense>
      </main>

      <SiteFooter
        themePreference={themePreference}
        onThemeChange={setThemePreference}
        onNavigate={navigateTo}
        onPrefetch={prefetchRoutePath}
      />
    </div>
  );
}
