import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from './Button';

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface SiteHeaderProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  navItems?: NavItem[];
  ctaVariant?: 'primary' | 'secondary';
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'Ürünler', href: '/aysdesk' },
  { label: 'İndirmeler', href: '/downloads' },
  { label: "Web'den Bağlan", href: '/connect' },
  { label: 'Kurumsal', href: '/pro' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPath = '',
  onNavigate,
  navItems = DEFAULT_NAV_ITEMS,
  ctaVariant = 'primary',
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLink = (e: React.MouseEvent, path: string) => {
    setMobileOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <>
      <header className="ds-header">
        <div className="ds-container ds-header-inner">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="ds-brand"
            aria-label="AysDesk Ana Sayfa"
          >
            <img
              src="/alaca-logo.svg"
              alt="Alaca Yazılım logosu"
              width={28}
              height={28}
              style={{ objectFit: 'contain', display: 'block' }}
            />
            <div>
              <div className="ds-brand-title">AysDesk</div>
              <div className="ds-brand-sub">by Alaca Yazılım</div>
            </div>
          </a>

          <nav className="ds-nav-desktop" aria-label="Ana menü">
            {navItems.map((item) => {
              const isActive = item.active || (currentPath && currentPath === item.href);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`ds-nav-link ${isActive ? 'ds-nav-link-active' : ''}`.trim()}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="ds-header-actions">
            <Button
              variant={ctaVariant}
              onClick={() => {
                if (onNavigate) onNavigate('/downloads');
                else window.location.assign('/downloads');
              }}
            >
              İndir
            </Button>
          </div>

          <button
            type="button"
            className="ds-icon-btn ds-mobile-toggle"
            aria-label="Menüyü aç"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="ds-mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobil navigasyon menüsü"
        >
          <div className="ds-mobile-drawer-top">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="ds-brand"
              aria-label="AysDesk Ana Sayfa"
            >
              <img
                src="/alaca-logo.svg"
                alt="Alaca Yazılım logosu"
                width={26}
                height={26}
                style={{ objectFit: 'contain', display: 'block' }}
              />
              <div>
                <div className="ds-brand-title">AysDesk</div>
                <div className="ds-brand-sub">by Alaca Yazılım</div>
              </div>
            </a>
            <button
              type="button"
              className="ds-icon-btn"
              aria-label="Menüyü kapat"
              onClick={() => setMobileOpen(false)}
            >
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <nav className="ds-mobile-drawer-nav" aria-label="Mobil menü bağlantıları">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLink(e, item.href)}
                className="ds-mobile-nav-link"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Button
            variant={ctaVariant}
            mobileFullWidth
            onClick={() => {
              setMobileOpen(false);
              if (onNavigate) onNavigate('/downloads');
              else window.location.assign('/downloads');
            }}
          >
            İndir
          </Button>
        </div>
      )}
    </>
  );
};
