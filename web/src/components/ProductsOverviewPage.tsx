import React from 'react';
import { Check, Headphones, Monitor, Minus, Server } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Eyebrow,
  InlineLink,
  PRODUCTS_CATALOG,
  Reveal,
  StickyMobileCta,
} from './ui';

interface ProductsOverviewPageProps {
  onNavigate: (path: string) => void;
}

const SCENARIOS = [
  {
    icon: Monitor,
    title: 'Bireysel kullanıcı ve hızlı yardım',
    desc: 'Kurulum yapmadan tek seferlik bağlantı açmak ve ekran paylaşmak istiyorsanız standart AysDesk yeterlidir.',
    href: '/aysdesk',
    linkLabel: 'AysDesk sayfasına git',
  },
  {
    icon: Headphones,
    title: 'Teknik destek ve yardım masası ekibi',
    desc: 'Müşteri cihazlarını klasörlemek, ekip yetkilerini ayırmak ve bağlantı geçmişini denetlemek için Professional uygundur.',
    href: '/pro',
    linkLabel: 'AysDesk Professional’ı incele',
  },
  {
    icon: Server,
    title: 'Kendi altyapısını yöneten kurum',
    desc: 'Bağlantı verisini şirket sunucusunda tutmak ve kendi markanızla EXE dağıtmak için Server ile Özel Marka birlikte kullanılır.',
    href: '/server',
    linkLabel: 'AysDesk Server’a git',
  },
];

const FULL_COMPARISON: Array<{
  feature: string;
  aysdesk: boolean | string;
  pro: boolean | string;
  server: boolean | string;
  custom: boolean | string;
}> = [
  { feature: 'Kurulum gerektirmez', aysdesk: true, pro: true, server: false, custom: true },
  { feature: 'Web bağlantısı', aysdesk: true, pro: true, server: true, custom: true },
  { feature: 'Merkezi cihaz yönetimi', aysdesk: false, pro: true, server: 'Aktif oturum listesi', custom: false },
  { feature: 'Rol bazlı yetki', aysdesk: false, pro: true, server: 'Sunucu yöneticisi', custom: false },
  { feature: 'Özel marka', aysdesk: false, pro: false, server: false, custom: true },
  { feature: 'Kendi sunucuda barındırma', aysdesk: false, pro: true, server: true, custom: true },
  { feature: 'Platform', aysdesk: 'Windows 10/11 · Web', pro: 'Windows 10/11 · Web', server: 'Linux Docker · Windows Server', custom: 'Windows 10/11 (Özel EXE)' },
];

export const ProductsOverviewPage: React.FC<ProductsOverviewPageProps> = ({ onNavigate }) => {
  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* 1. Hero (#F1F5FF) */}
      <section className="ds-band-tint" style={{ borderTop: 0 }}>
        <div className="ds-container">
          <div className="ds-prose">
            <Eyebrow>AysDesk Ürün Ailesi</Eyebrow>
            <h1 className="ds-hero-h1">Ürünler</h1>
            <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
              Bireysel destek oturumlarından çok ekipli yardım masası yönetimine ve kendi
              sunucunuzda barındırmaya kadar ihtiyacınıza uyan AysDesk bileşenini seçin.
            </p>
          </div>
        </div>
      </section>

      {/* 2. 4 Ürün Kartı (Beyaz) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS_CATALOG.map((prod) => {
              const Icon = prod.icon;
              const isDownloadFile = prod.secondaryCtaHref.endsWith('.pdf');
              return (
                <article
                  key={prod.slug}
                  className={`ds-card ds-card-interactive ${prod.recommended ? 'ds-card-featured' : ''}`.trim()}
                  style={{ padding: 0, overflow: 'hidden', gap: 0 }}
                >
                  <div
                    style={{
                      aspectRatio: '16 / 10',
                      backgroundColor: 'var(--bg-alt)',
                      borderBottom: '1px solid var(--border)',
                      overflow: 'hidden',
                    }}
                  >
                    <img
                      src={prod.previewSrc}
                      srcSet={prod.previewSrcSet}
                      alt={prod.previewAlt}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                        display: 'block',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      padding: 'var(--space-24)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-12)',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      {prod.href === '/pro' ? (
                        <img
                          src="/pro-icon.png?v=3"
                          alt="AysDesk Professional"
                          width={24}
                          height={24}
                          style={{ objectFit: 'contain', display: 'block' }}
                        />
                      ) : (
                        <Icon size={20} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                      )}
                      {prod.recommended && <Badge tone="accent">Önerilen</Badge>}
                    </div>
                    <h3 className="ds-h3">{prod.name}</h3>
                    <p className="ds-muted">{prod.audience}</p>
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: '4px 0 8px 0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        fontSize: '14px',
                        color: 'var(--text)',
                      }}
                    >
                      {prod.highlights.map((h) => (
                        <li key={h} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <Check
                            size={15}
                            strokeWidth={2}
                            style={{ color: 'var(--success)', flexShrink: 0, marginTop: '3px' }}
                            aria-hidden="true"
                          />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '6px' }}>
                      {isDownloadFile ? (
                        <ButtonLink
                          href={prod.secondaryCtaHref}
                          download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                          variant="secondary"
                          mobileFullWidth
                          style={{ width: '100%' }}
                        >
                          {prod.secondaryCtaLabel}
                        </ButtonLink>
                      ) : (
                        <Button
                          variant="secondary"
                          mobileFullWidth
                          style={{ width: '100%' }}
                          onClick={() => onNavigate(prod.secondaryCtaHref)}
                        >
                          {prod.secondaryCtaLabel}
                        </Button>
                      )}
                      <InlineLink href={prod.href} onClick={go(prod.href)} compact>
                        İncele
                      </InlineLink>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Hangisini Seçmeliyim? (#F1F5FF) */}
      <section className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Seçim rehberi</Eyebrow>
              <h2 className="ds-marketing-h2">Hangisini seçmeliyim?</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SCENARIOS.map((sc) => (
                <Card
                  key={sc.title}
                  interactive
                  icon={sc.icon}
                  title={sc.title}
                  description={sc.desc}
                  linkLabel={sc.linkLabel}
                  linkHref={sc.href}
                  onLinkClick={go(sc.href)}
                />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Karşılaştırma Tablosu (Beyaz) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Özellik matrisi</Eyebrow>
              <h2 className="ds-marketing-h2">Tüm ürünleri karşılaştırın</h2>
            </div>

            <div className="ds-table-scroll ds-table-sticky-col">
              <table className="ds-table">
                <caption className="sr-only">AysDesk tüm ürün özellikleri karşılaştırma tablosu</caption>
                <thead>
                  <tr>
                    <th>Özellik</th>
                    <th>AysDesk</th>
                    <th>AysDesk Professional</th>
                    <th>AysDesk Server</th>
                    <th>Özel Marka</th>
                  </tr>
                </thead>
                <tbody>
                  {FULL_COMPARISON.map((row) => (
                    <tr key={row.feature}>
                      <td style={{ fontWeight: 500 }}>{row.feature}</td>
                      {[row.aysdesk, row.pro, row.server, row.custom].map((cell, idx) => (
                        <td key={idx}>
                          {typeof cell === 'boolean' ? (
                            cell ? (
                              <Check size={16} style={{ color: 'var(--success)' }} aria-label="Var" />
                            ) : (
                              <Minus size={16} style={{ color: 'var(--text-muted)' }} aria-label="Yok" />
                            )
                          ) : (
                            <span>{cell}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Kapanış CTA (#2563EB) */}
      <section className="ds-band-brand" data-cta-band="true">
        <div className="ds-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-24)',
            }}
          >
            <div className="ds-prose">
              <h2 className="ds-marketing-h2">Hâlâ emin değil misiniz? Bize ulaşın</h2>
              <p className="ds-muted" style={{ marginTop: '10px' }}>
                Ekibiniz için doğru kurulum modelini birlikte belirleyelim: +90 216 354 6400
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-16)' }}>
              <Button variant="inverse" mobileFullWidth onClick={() => onNavigate('/contact')}>
                İletişime geç
              </Button>
              <InlineLink href="/downloads" onClick={go('/downloads')} inverse>
                İndirmelere git
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      <StickyMobileCta onAction={() => onNavigate('/downloads')} />
    </div>
  );
};
