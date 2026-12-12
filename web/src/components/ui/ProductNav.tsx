import React, { useEffect, useState } from 'react';
import { ChevronRight, Monitor, Paintbrush, Server, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Badge, Card } from './Card';
import { Button } from './Button';

export type ProductSlug = 'aysdesk' | 'pro' | 'server' | 'custom';

export interface ProductCatalogEntry {
  slug: ProductSlug;
  name: string;
  shortName: string;
  href: string;
  icon: LucideIcon;
  audience: string;
  summary: string;
  highlights: string[];
  recommended?: boolean;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  previewSrc: string;
  previewSrcSet: string;
  previewAlt: string;
}

export const PRODUCTS_CATALOG: ProductCatalogEntry[] = [
  {
    slug: 'aysdesk',
    name: 'AysDesk',
    shortName: 'AysDesk',
    href: '/aysdesk',
    icon: Monitor,
    audience: 'Bireysel kullanıcılar ve anlık teknik destek bağlantıları',
    summary: 'Kurulum gerektirmeyen tek dosya ile uzak bilgisayarlara hızla bağlanın.',
    highlights: [
      'Windows 10/11 kurulumsuz tek EXE',
      'Çoklu sekme ve ayrılabilir pencere',
      'Kilit ekranı ve iki yönlü pano aktarımı',
    ],
    secondaryCtaLabel: 'İndir',
    secondaryCtaHref: '/downloads',
    previewSrc: '/screenshots/desktop-home.png',
    previewSrcSet: '/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x',
    previewAlt: 'AysDesk masaüstü istemcisi ekran görüntüsü',
  },
  {
    slug: 'pro',
    name: 'AysDesk Professional',
    shortName: 'Professional',
    href: '/pro',
    icon: ShieldCheck,
    audience: 'Teknik destek, yardım masası ve saha BT ekipleri',
    summary: 'Müşteri klasörleri, rol bazlı parola yetkisi ve ERP bağlantısı tek panelde.',
    highlights: [
      'Müşteri alt klasörleri ve canlı durum',
      'Admin / Kullanıcı rol ayrımı ve loglar',
      'Tek kullanımlık kurulum linki ve webhook',
    ],
    recommended: true,
    secondaryCtaLabel: 'Pro Konsolu',
    secondaryCtaHref: '/pro/connect',
    previewSrc: '/screenshots/pro-console.png',
    previewSrcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
    previewAlt: 'AysDesk Professional konsol ekran görüntüsü',
  },
  {
    slug: 'server',
    name: 'AysDesk Server',
    shortName: 'Server',
    href: '/server',
    icon: Server,
    audience: 'Kendi sunucusunu ve verisini kendi ağında tutmak isteyen kurumlar',
    summary: 'Docker Compose veya Windows Server üzerinde bağımsız sinyal ve aktarım altyapısı.',
    highlights: [
      'Tek komutla Docker veya Windows kurulumu',
      '8788 portu üzerinden yönetim konsolu',
      'IP beyaz listesi ve yerel ağ (LAN) modu',
    ],
    secondaryCtaLabel: 'Kurulum Kılavuzu',
    secondaryCtaHref: '/docs/aysdesk-sunucu-kurulum.pdf',
    previewSrc: '/screenshots/server-admin.png',
    previewSrcSet: '/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x',
    previewAlt: 'AysDesk Server yönetim paneli ekran görüntüsü',
  },
  {
    slug: 'custom',
    name: 'Özel Marka',
    shortName: 'Özel Marka',
    href: '/custom',
    icon: Paintbrush,
    audience: 'Müşterilerine kendi ad ve logosuyla araç dağıtmak isteyen firmalar',
    summary: 'Uygulama adı, kurum logosu ve sunucu ayarları içine gömülü özel EXE üretin.',
    highlights: [
      'Özel logo ve kurum adı ile derleme',
      'Kilitli sunucu adresi ve ortak anahtar',
      'Dahili CIDR IP kısıtlaması tanımı',
    ],
    secondaryCtaLabel: 'Marka Oluştur',
    secondaryCtaHref: '/custom',
    previewSrc: '/screenshots/desktop-tabs.png',
    previewSrcSet: '/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x',
    previewAlt: 'Özel marka masaüstü oturum görünümü',
  },
];

export const ProductBreadcrumb: React.FC<{
  productName: string;
  onNavigate: (path: string) => void;
}> = ({ productName, onNavigate }) => (
  <nav aria-label="Sayfa konumu" className="ds-breadcrumb">
    <a
      href="/products"
      onClick={(e) => {
        e.preventDefault();
        onNavigate('/products');
      }}
      className="ds-breadcrumb-link"
    >
      Ürünler
    </a>
    <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
    <span aria-current="page" style={{ color: 'var(--text)', fontWeight: 500 }}>
      {productName}
    </span>
  </nav>
);

export const ProductSubTabs: React.FC<{
  activeSlug: ProductSlug;
  onNavigate: (path: string) => void;
}> = ({ activeSlug, onNavigate }) => (
  <div className="ds-product-tabs-wrap">
    <div className="ds-container">
      <nav aria-label="Ürün sayfaları geçişi" className="ds-product-tabs">
        {PRODUCTS_CATALOG.map((prod) => {
          const isActive = prod.slug === activeSlug;
          return (
            <a
              key={prod.slug}
              href={prod.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(prod.href);
              }}
              className={`ds-product-tab ${isActive ? 'ds-product-tab-active' : ''}`.trim()}
            >
              {prod.name}
            </a>
          );
        })}
      </nav>
    </div>
  </div>
);

export const OtherProductsSection: React.FC<{
  excludeSlug: ProductSlug;
  onNavigate: (path: string) => void;
  surface?: 'white' | 'tint';
}> = ({ excludeSlug, onNavigate, surface = 'tint' }) => {
  const others = PRODUCTS_CATALOG.filter((p) => p.slug !== excludeSlug);
  const bandClass = surface === 'tint' ? 'ds-band-tint' : 'ds-band-white';

  return (
    <section className={bandClass}>
      <div className="ds-container">
        <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
          <p className="ds-eyebrow">Ürün ailesi</p>
          <h2 className="ds-marketing-h2">Diğer ürünler</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {others.map((prod) => (
            <article
              key={prod.slug}
              className={`ds-card ds-card-interactive ${prod.recommended ? 'ds-card-featured' : ''}`.trim()}
            >
              <div
                style={{
                  aspectRatio: '16 / 10',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg-alt)',
                }}
              >
                <img
                  src={prod.previewSrc}
                  srcSet={prod.previewSrcSet}
                  alt={prod.previewAlt}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
                <h3 className="ds-h3">{prod.name}</h3>
                {prod.recommended && <Badge tone="accent">Önerilen</Badge>}
              </div>
              <p className="ds-muted">{prod.audience}</p>
              <div style={{ marginTop: 'auto', paddingTop: '6px' }}>
                <Button
                  variant="secondary"
                  mobileFullWidth
                  onClick={() => onNavigate(prod.href)}
                >
                  İncele
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export const StickyMobileCta: React.FC<{
  label?: string;
  onAction: () => void;
}> = ({ label = 'İndir', onAction }) => {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [footerOrCtaVisible, setFooterOrCtaVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      const targets = Array.from(
        document.querySelectorAll('footer.ds-footer, [data-cta-band="true"]'),
      );
      if (targets.length > 0) {
        const visibleSet = new Set<Element>();
        io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) visibleSet.add(entry.target);
              else visibleSet.delete(entry.target);
            }
            setFooterOrCtaVisible(visibleSet.size > 0);
          },
          { threshold: 0.05 },
        );
        for (const el of targets) io.observe(el);
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      io?.disconnect();
    };
  }, []);

  if (!scrolledPastHero || footerOrCtaVisible) return null;

  return (
    <div className="ds-mobile-sticky-cta" role="region" aria-label="Hızlı indirme çubuğu">
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>AysDesk</div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Windows 10/11 · Kurulumsuz</div>
      </div>
      <Button variant="primary" onClick={onAction}>
        {label}
      </Button>
    </div>
  );
};
