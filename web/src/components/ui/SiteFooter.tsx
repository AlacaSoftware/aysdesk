import React, { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { Button } from './Button';

export type ThemePreference = 'light' | 'dark';

export interface SiteFooterProps {
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate?: (path: string) => void;
  onPrefetch?: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  themePreference,
  onThemeChange,
  onNavigate,
  onPrefetch,
}) => {
  const [openMobileCol, setOpenMobileCol] = useState<number | null>(null);

  const handleInternal = (e: React.MouseEvent, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const columns = [
    {
      title: 'Ürünler',
      links: [
        { label: 'AysDesk', href: '/aysdesk' },
        { label: 'AysDesk Professional', href: '/pro' },
        { label: 'AysDesk Server', href: '/server' },
        { label: 'Özel Marka', href: '/custom' },
        { label: 'Tüm ürünler', href: '/products' },
      ],
    },
    {
      title: 'Kaynaklar',
      links: [
        { label: 'Kullanım Kılavuzu', href: '/guide' },
        {
          label: 'Kurulum Kılavuzu (PDF)',
          href: '/docs/aysdesk-sunucu-kurulum.pdf',
          download: true,
        },
        { label: 'Sunucu dokümanı', href: '/server' },
        { label: 'Sık Sorulan Sorular', href: '/faq' },
      ],
    },
    {
      title: 'Hızlı erişim',
      links: [
        { label: 'İndirmeler', href: '/downloads' },
        { label: "Web'den Bağlan", href: '/connect' },
        { label: 'Pro Girişi', href: '/pro/connect' },
      ],
    },
    {
      title: 'Kurumsal',
      links: [
        { label: 'Hakkımızda', href: '/about' },
        { label: 'İletişim', href: '/contact' },
        { label: 'Alaca Yazılım', href: 'https://alacayazilim.com.tr', external: true },
        { label: 'AYS Yazılım', href: 'https://www.aysyazilim.com/', external: true },
        { label: '+90 216 354 6400', href: 'tel:+902163546400', externalLinkNoIcon: true },
      ],
    },
  ];

  return (
    <footer className="ds-footer">
      <div className="ds-container">
        <div className="ds-footer-cta">
          <p className="ds-h3" style={{ color: '#ffffff', margin: 0 }}>
            Başlamaya hazır mısınız?
          </p>
          <Button
            variant="inverse"
            onClick={() => {
              if (onNavigate) onNavigate('/downloads');
              else window.location.assign('/downloads');
            }}
          >
            İndir
          </Button>
        </div>

        <div className="ds-footer-grid">
          {columns.map((col, idx) => {
            const isMobileExpanded = openMobileCol === idx;
            return (
              <div key={col.title}>
                {/* Masaüstü / tablet sabit başlık */}
                <h2 className="ds-footer-heading hidden sm:block">{col.title}</h2>

                {/* Mobil akordeon başlık */}
                <button
                  type="button"
                  aria-expanded={isMobileExpanded}
                  onClick={() => setOpenMobileCol((curr) => (curr === idx ? null : idx))}
                  className="sm:hidden w-full flex items-center justify-between py-3 text-left"
                  style={{
                    minHeight: '44px',
                    background: 'transparent',
                    border: 0,
                    borderBottom: '1px solid var(--bg-dark-border)',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <span>{col.title}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    style={{
                      transform: isMobileExpanded ? 'rotate(180deg)' : 'none',
                      transition: 'transform var(--transition-fast)',
                    }}
                  />
                </button>

                <ul className={`ds-footer-list ${isMobileExpanded ? 'flex' : 'hidden sm:flex'} pt-2 sm:pt-0`}>
                  {col.links.map((item) => (
                    <li key={item.label}>
                      {'external' in item && item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ds-footer-link"
                          style={{ gap: '6px' }}
                        >
                          <span>{item.label}</span>
                          <ExternalLink size={13} aria-hidden="true" style={{ opacity: 0.75 }} />
                        </a>
                      ) : 'externalLinkNoIcon' in item && item.externalLinkNoIcon ? (
                        <a href={item.href} className="ds-footer-link">
                          {item.label}
                        </a>
                      ) : 'download' in item && item.download ? (
                        <a
                          href={item.href}
                          download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                          className="ds-footer-link"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <a
                          href={item.href}
                          onMouseEnter={() => onPrefetch?.(item.href)}
                          onFocus={() => onPrefetch?.(item.href)}
                          onClick={(e) => handleInternal(e, item.href)}
                          className="ds-footer-link"
                        >
                          {item.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="ds-footer-bottom">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
            <span>Powered by AysDesk · Alaca Yazılım &amp; AYS Yazılım</span>
          </div>

          <div className="ds-theme-switcher" role="group" aria-label="Tema seçimi">
            {(
              [
                ['light', 'Açık'],
                ['dark', 'Koyu'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={themePreference === key}
                onClick={() => onThemeChange(key)}
                className="ds-theme-btn"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
