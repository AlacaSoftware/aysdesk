import React, { useEffect, useState } from 'react';
import { WebViewerTab } from './components/WebViewerTab';
import { DownloadSelfHostTab } from './components/DownloadSelfHostTab';
import { CustomBuilderTab } from './components/CustomBuilderTab';
import { EnrollDownloadPage } from './components/EnrollDownloadPage';
import { ProWorkspacePage } from './components/ProWorkspacePage';
import { ProPromoPage } from './components/ProPromoPage';
import { AysDeskProductPage } from './components/AysDeskProductPage';
import { ProductsOverviewPage } from './components/ProductsOverviewPage';
import { DownloadsStorePage } from './components/DownloadsStorePage';
import { GuidePage } from './components/GuidePage';
import { StyleGuidePage } from './components/StyleGuidePage';
import { LandingPage } from './components/LandingPage';
import { SiteFooter, SiteHeader, type ThemePreference } from './components/ui';
import routeMetaList from './seo/routeMeta.json';

type RouteKey =
  | 'landing'
  | 'products'
  | 'aysdesk'
  | 'downloads'
  | 'connect'
  | 'guide'
  | 'styleguide'
  | 'pro-promo'
  | 'pro-connect'
  | 'download'
  | 'builder';

interface ServerStatus {
  publicKey: string;
  githubRepoUrl: string;
  hasTemplateExe: boolean;
  templateExeSizeBytes?: number;
  latestVersion?: string;
  adminPort?: number;
}

interface RouteMetaItem {
  key: RouteKey;
  path: string;
  title: string;
  description: string;
  robots?: string;
}

const ROUTE_META_MAP = Object.fromEntries(
  (routeMetaList as RouteMetaItem[]).map((item) => [item.key, item]),
) as Record<RouteKey, RouteMetaItem>;

function resolveRouteFromLocation(): RouteKey {
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  if (/^\/pro\/(connect|portal|console)(\/|$)/.test(path)) return 'pro-connect';
  if (/^\/pro(\/|$)/.test(path)) return 'pro-promo';
  if (/^\/(products|urunler)(\/|$)/.test(path)) return 'products';
  if (/^\/(downloads|store|indir)(\/|$)/.test(path)) return 'downloads';
  if (/^\/aysdesk(\/|$)/.test(path)) return 'aysdesk';
  if (/^\/(styleguide|stil-rehberi)(\/|$)/.test(path)) return 'styleguide';
  if (/^\/(guide|kullanim|nasil-kullanilir)(\/|$)/.test(path)) return 'guide';
  if (/^\/(connect|baglan)(\/|$)/.test(path) || params.has('id') || params.has('connect')) return 'connect';
  if (/^\/(server|sunucu|self-host|download)(\/|$)/.test(path)) return 'download';
  if (/^\/(custom|ozel-marka|builder)(\/|$)/.test(path)) return 'builder';
  return 'landing';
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
    case 'guide':
      return '/guide';
    default:
      return '';
  }
}

function updateDocumentHead(route: RouteKey, version: string) {
  const meta = ROUTE_META_MAP[route];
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

  const ldScript = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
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

export default function App() {
  const enrollMatch = window.location.pathname.match(/^\/d\/([A-Za-z0-9]{4,24})\/?$/);
  const [route, setRoute] = useState<RouteKey>(resolveRouteFromLocation);
  const [proConnectReq, setProConnectReq] = useState<{ id: string; pass?: string; pro?: boolean } | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('aysdesk_theme_pref');
      if (saved === 'dark') return 'dark';
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', themePreference === 'dark');
    try {
      localStorage.setItem('aysdesk_theme_pref', themePreference);
    } catch {
      // ignore
    }
  }, [themePreference]);

  const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const defaultServerUrl = `${wsProto}//${window.location.host}`;

  const navigateTo = (target: string) => {
    const [rawPath, hashPart] = target.split('#');
    const cleanPath = rawPath || '/';
    if (window.location.pathname + window.location.hash !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(resolveRouteFromLocation());
    if (hashPart) {
      window.setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else if (window.location.pathname === cleanPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const effectiveVersion = serverStatus?.latestVersion || __APP_VERSION__;
  const hasTemplateExe = serverStatus ? serverStatus.hasTemplateExe : undefined;

  useEffect(() => {
    updateDocumentHead(route, effectiveVersion);
  }, [route, effectiveVersion]);

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((data) => setServerStatus(data))
      .catch(() => {});
  }, []);

  if (enrollMatch) {
    return (
      <div className="ds-root" data-ds-theme={themePreference}>
        <EnrollDownloadPage code={enrollMatch[1]} />
      </div>
    );
  }

  if (route === 'styleguide') {
    return <StyleGuidePage onNavigate={navigateTo} />;
  }

  const isProView = route === 'pro-connect';

  if (isProView) {
    return (
      <div
        className="ds-root"
        data-ds-theme={themePreference}
        style={{ minHeight: '100vh', backgroundColor: 'var(--bg)', color: 'var(--text)' }}
      >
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
      </div>
    );
  }

  // Hero veya üst kartta birincil dolu buton olan sayfalarda Header CTA'sı ikincil stilde kalır (tek dolu buton kuralı)
  const headerCtaVariant =
    route === 'products' || route === 'guide' ? 'primary' : 'secondary';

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
        ctaVariant={headerCtaVariant}
      />

      <main style={{ flex: '1 1 auto', width: '100%' }}>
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
        {route === 'guide' && <GuidePage onNavigate={navigateTo} />}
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
      </main>

      <SiteFooter
        themePreference={themePreference}
        onThemeChange={setThemePreference}
        onNavigate={navigateTo}
      />
    </div>
  );
}
