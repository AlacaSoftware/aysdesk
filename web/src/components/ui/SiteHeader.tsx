import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { Button } from './Button';
import { PRODUCTS_CATALOG } from './ProductNav';

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface SiteHeaderProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onPrefetch?: (path: string) => void;
  navItems?: NavItem[];
  ctaVariant?: 'primary' | 'secondary';
}

type DesktopMenuKey = 'products' | 'resources' | 'corporate' | null;
type MobileAccordionKey = 'products' | 'resources' | 'corporate' | null;

const RESOURCES_LINKS = [
  { label: 'Kullanım Kılavuzu', href: '/guide', external: false, download: false },
  {
    label: 'Kurulum Kılavuzu (PDF)',
    href: '/docs/aysdesk-sunucu-kurulum.pdf',
    external: false,
    download: true,
  },
  {
    label: 'Sunucu Dokümanı',
    href: '/server',
    external: false,
    download: false,
  },
  { label: 'Sık Sorulan Sorular', href: '/faq', external: false, download: false },
];

const CORPORATE_LINKS = [
  { label: 'Hakkımızda', href: '/about', external: false },
  { label: 'İletişim', href: '/contact', external: false },
  { label: 'AYS Yazılım', href: 'https://www.aysyazilim.com/', external: true },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPath = '',
  onNavigate,
  onPrefetch,
  ctaVariant = 'primary',
}) => {
  const [openMenu, setOpenMenu] = useState<DesktopMenuKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAcc, setMobileAcc] = useState<MobileAccordionKey>('products');
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isProductActive = ['/products', '/aysdesk', '/pro', '/server', '/custom'].includes(
    currentPath,
  );
  const isDownloadsActive = currentPath === '/downloads';
  const isConnectActive = currentPath === '/connect';
  const isResourcesActive = ['/guide', '/faq'].includes(currentPath);
  const isCorporateActive = ['/about', '/contact'].includes(currentPath);

  const prefetch = (path: string) => {
    if (onPrefetch) onPrefetch(path);
  };

  const cancelHoverClose = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  };

  useEffect(() => {
    return () => cancelHoverClose();
  }, []);

  useEffect(() => {
    const onDocPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    window.addEventListener('keydown', onDocKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown);
      window.removeEventListener('keydown', onDocKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleInternalLink = (e: React.MouseEvent, path: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a, button'));
    if (items.length === 0) return;
    e.preventDefault();
    const activeIdx = items.findIndex((el) => el === document.activeElement);
    const nextIdx =
      e.key === 'ArrowDown'
        ? (activeIdx + 1) % items.length
        : (activeIdx - 1 + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  const handleTriggerArrow = (menu: Exclude<DesktopMenuKey, null>) => (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpenMenu(menu);
    }
  };

  return (
    <>
      <header ref={headerRef} className={`ds-header ${scrolled ? 'ds-header-scrolled' : ''}`.trim()}>
        <div className="ds-container ds-header-inner">
          <a
            href="/"
            onClick={(e) => handleInternalLink(e, '/')}
            className="ds-brand"
            aria-label="AysDesk Ana Sayfa"
          >
            <img
              src={currentPath === '/pro' ? '/pro-icon.png?v=3' : '/alaca-logo.svg?v=2'}
              alt="AYS Yazılım logosu"
              width={28}
              height={28}
              style={{ objectFit: 'contain', display: 'block' }}
            />
            <div>
              <div className="ds-brand-title">AysDesk</div>
              <div className="ds-brand-sub">by AYS Yazılım</div>
            </div>
          </a>

          <nav className="ds-nav-desktop" aria-label="Ana menü">
            {/* Ürünler Mega Menü */}
            <div
              className="ds-nav-group"
              onMouseEnter={() => {
                cancelHoverClose();
                setOpenMenu('products');
              }}
              onMouseLeave={scheduleHoverClose}
              onFocus={() => {
                cancelHoverClose();
                setOpenMenu('products');
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setOpenMenu(null);
                }
              }}
            >
              <a
                href="/products"
                onMouseEnter={() => prefetch('/products')}
                onFocus={() => prefetch('/products')}
                onClick={(e) => handleInternalLink(e, '/products')}
                onKeyDown={handleTriggerArrow('products')}
                aria-expanded={openMenu === 'products'}
                aria-haspopup="true"
                aria-current={isProductActive ? 'page' : undefined}
                className={`ds-nav-link ${isProductActive ? 'ds-nav-link-active' : ''}`.trim()}
              >
                <span>Ürünler</span>
                <ChevronDown
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  style={{
                    transform: openMenu === 'products' ? 'rotate(180deg)' : 'none',
                    transition: 'transform var(--transition-fast)',
                  }}
                />
              </a>

              {openMenu === 'products' && (
                <div
                  className="ds-mega-panel"
                  role="region"
                  aria-label="Ürünler menüsü"
                  onKeyDown={handlePanelKeyDown}
                >
                  <div className="ds-mega-grid">
                    {PRODUCTS_CATALOG.map((prod) => {
                      const Icon = prod.icon;
                      return (
                        <a
                          key={prod.slug}
                          href={prod.href}
                          onMouseEnter={() => prefetch(prod.href)}
                          onFocus={() => prefetch(prod.href)}
                          onClick={(e) => handleInternalLink(e, prod.href)}
                          className="ds-mega-item"
                        >
                          <Icon
                            size={20}
                            strokeWidth={1.75}
                            style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '2px' }}
                            aria-hidden="true"
                          />
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                              {prod.name}
                            </div>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                              {prod.summary}
                            </div>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                  <a
                    href="/products"
                    onClick={(e) => handleInternalLink(e, '/products')}
                    className="ds-mega-footer"
                  >
                    <span>Tüm ürünleri karşılaştır</span>
                    <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <a
              href="/downloads"
              onMouseEnter={() => prefetch('/downloads')}
              onFocus={() => prefetch('/downloads')}
              onClick={(e) => handleInternalLink(e, '/downloads')}
              aria-current={isDownloadsActive ? 'page' : undefined}
              className={`ds-nav-link ${isDownloadsActive ? 'ds-nav-link-active' : ''}`.trim()}
            >
              İndirmeler
            </a>

            <a
              href="/connect"
              onMouseEnter={() => prefetch('/connect')}
              onFocus={() => prefetch('/connect')}
              onClick={(e) => handleInternalLink(e, '/connect')}
              aria-current={isConnectActive ? 'page' : undefined}
              className={`ds-nav-link ${isConnectActive ? 'ds-nav-link-active' : ''}`.trim()}
            >
              Web&apos;den Bağlan
            </a>

            {/* Kaynaklar Açılır Menü */}
            <div
              className="ds-nav-group"
              onMouseEnter={() => {
                cancelHoverClose();
                if (openMenu !== 'resources') hoverOpenedAtRef.current = Date.now();
                setOpenMenu('resources');
              }}
              onMouseLeave={scheduleHoverClose}
              onFocus={() => {
                cancelHoverClose();
                setOpenMenu('resources');
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setOpenMenu(null);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'resources'}
                aria-haspopup="true"
                onClick={() => {
                  const justHovered = Date.now() - hoverOpenedAtRef.current < 400;
                  if (justHovered && openMenu === 'resources') return;
                  setOpenMenu((m) => (m === 'resources' ? null : 'resources'));
                }}
                onKeyDown={handleTriggerArrow('resources')}
                className={`ds-nav-link ${isResourcesActive ? 'ds-nav-link-active' : ''}`.trim()}
              >
                <span>Kaynaklar</span>
                <ChevronDown
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  style={{
                    transform: openMenu === 'resources' ? 'rotate(180deg)' : 'none',
                    transition: 'transform var(--transition-fast)',
                  }}
                />
              </button>

              {openMenu === 'resources' && (
                <div
                  className="ds-dropdown-panel"
                  role="region"
                  aria-label="Kaynaklar menüsü"
                  onKeyDown={handlePanelKeyDown}
                >
                  {RESOURCES_LINKS.map((item) =>
                    item.download ? (
                      <a
                        key={item.href}
                        href={item.href}
                        download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                        onClick={() => setOpenMenu(null)}
                        className="ds-dropdown-item"
                      >
                        <span>{item.label}</span>
                      </a>
                    ) : (
                      <a
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => prefetch(item.href)}
                        onFocus={() => prefetch(item.href)}
                        onClick={(e) => handleInternalLink(e, item.href)}
                        className="ds-dropdown-item"
                      >
                        <span>{item.label}</span>
                      </a>
                    ),
                  )}
                </div>
              )}
            </div>

            {/* Kurumsal Açılır Menü */}
            <div
              className="ds-nav-group"
              onMouseEnter={() => {
                cancelHoverClose();
                if (openMenu !== 'corporate') hoverOpenedAtRef.current = Date.now();
                setOpenMenu('corporate');
              }}
              onMouseLeave={scheduleHoverClose}
              onFocus={() => {
                cancelHoverClose();
                setOpenMenu('corporate');
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setOpenMenu(null);
                }
              }}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'corporate'}
                aria-haspopup="true"
                onClick={() => {
                  const justHovered = Date.now() - hoverOpenedAtRef.current < 400;
                  if (justHovered && openMenu === 'corporate') return;
                  setOpenMenu((m) => (m === 'corporate' ? null : 'corporate'));
                }}
                onKeyDown={handleTriggerArrow('corporate')}
                className={`ds-nav-link ${isCorporateActive ? 'ds-nav-link-active' : ''}`.trim()}
              >
                <span>Kurumsal</span>
                <ChevronDown
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  style={{
                    transform: openMenu === 'corporate' ? 'rotate(180deg)' : 'none',
                    transition: 'transform var(--transition-fast)',
                  }}
                />
              </button>

              {openMenu === 'corporate' && (
                <div
                  className="ds-dropdown-panel"
                  role="region"
                  aria-label="Kurumsal menüsü"
                  onKeyDown={handlePanelKeyDown}
                >
                  {CORPORATE_LINKS.map((item) =>
                    item.external ? (
                      <a
                        key={item.href}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpenMenu(null)}
                        className="ds-dropdown-item"
                      >
                        <span>{item.label}</span>
                        <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" style={{ color: 'var(--text-muted)' }} />
                      </a>
                    ) : (
                      <a
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => prefetch(item.href)}
                        onFocus={() => prefetch(item.href)}
                        onClick={(e) => handleInternalLink(e, item.href)}
                        className="ds-dropdown-item"
                      >
                        <span>{item.label}</span>
                      </a>
                    ),
                  )}
                </div>
              )}
            </div>
          </nav>

          <div className="ds-header-actions" style={{ gap: '12px' }}>
            <a
              href="/pro/connect"
              onMouseEnter={() => prefetch('/pro/connect')}
              onFocus={() => prefetch('/pro/connect')}
              onClick={(e) => handleInternalLink(e, '/pro/connect')}
              className="ds-nav-link"
              style={{ color: 'var(--accent)', fontWeight: 600 }}
            >
              Pro Girişi
            </a>
            <Button
              variant={ctaVariant}
              onMouseEnter={() => prefetch('/downloads')}
              onFocus={() => prefetch('/downloads')}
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
              onClick={(e) => handleInternalLink(e, '/')}
              className="ds-brand"
              aria-label="AysDesk Ana Sayfa"
            >
              <img
                src={currentPath === '/pro' ? '/pro-icon.png?v=3' : '/alaca-logo.svg?v=2'}
                alt="AYS Yazılım logosu"
                width={26}
                height={26}
                style={{ objectFit: 'contain', display: 'block' }}
              />
              <div>
                <div className="ds-brand-title">AysDesk</div>
                <div className="ds-brand-sub">by AYS Yazılım</div>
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
            {/* Ürünler Akordeon */}
            <button
              type="button"
              aria-expanded={mobileAcc === 'products'}
              onClick={() => setMobileAcc((a) => (a === 'products' ? null : 'products'))}
              className="ds-mobile-acc-btn"
              style={isProductActive ? { color: 'var(--accent)', fontWeight: 600 } : undefined}
            >
              <span>Ürünler</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                style={{
                  transform: mobileAcc === 'products' ? 'rotate(180deg)' : 'none',
                  transition: 'transform var(--transition-fast)',
                }}
              />
            </button>
            {mobileAcc === 'products' && (
              <div className="ds-mobile-acc-panel">
                {PRODUCTS_CATALOG.map((prod) => (
                  <a
                    key={prod.slug}
                    href={prod.href}
                    onClick={(e) => handleInternalLink(e, prod.href)}
                    className={`ds-mobile-sub-link ${currentPath === prod.href ? 'ds-mobile-sub-link-active' : ''}`.trim()}
                  >
                    <span>{prod.name}</span>
                  </a>
                ))}
                <a
                  href="/products"
                  onClick={(e) => handleInternalLink(e, '/products')}
                  className={`ds-mobile-sub-link ${currentPath === '/products' ? 'ds-mobile-sub-link-active' : ''}`.trim()}
                  style={{ color: 'var(--accent)' }}
                >
                  <span>Tüm ürünleri karşılaştır</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
              </div>
            )}

            <a
              href="/downloads"
              onClick={(e) => handleInternalLink(e, '/downloads')}
              className={`ds-mobile-nav-link ${isDownloadsActive ? 'ds-mobile-sub-link-active' : ''}`.trim()}
            >
              İndirmeler
            </a>

            <a
              href="/connect"
              onClick={(e) => handleInternalLink(e, '/connect')}
              className={`ds-mobile-nav-link ${isConnectActive ? 'ds-mobile-sub-link-active' : ''}`.trim()}
            >
              Web&apos;den Bağlan
            </a>

            {/* Kaynaklar Akordeon */}
            <button
              type="button"
              aria-expanded={mobileAcc === 'resources'}
              onClick={() => setMobileAcc((a) => (a === 'resources' ? null : 'resources'))}
              className="ds-mobile-acc-btn"
              style={isResourcesActive ? { color: 'var(--accent)', fontWeight: 600 } : undefined}
            >
              <span>Kaynaklar</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                style={{
                  transform: mobileAcc === 'resources' ? 'rotate(180deg)' : 'none',
                  transition: 'transform var(--transition-fast)',
                }}
              />
            </button>
            {mobileAcc === 'resources' && (
              <div className="ds-mobile-acc-panel">
                {RESOURCES_LINKS.map((item) =>
                  item.download ? (
                    <a
                      key={item.href}
                      href={item.href}
                      download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                      onClick={() => setMobileOpen(false)}
                      className="ds-mobile-sub-link"
                    >
                      <span>{item.label}</span>
                    </a>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleInternalLink(e, item.href)}
                      className={`ds-mobile-sub-link ${currentPath === item.href ? 'ds-mobile-sub-link-active' : ''}`.trim()}
                    >
                      <span>{item.label}</span>
                    </a>
                  ),
                )}
              </div>
            )}

            {/* Kurumsal Akordeon */}
            <button
              type="button"
              aria-expanded={mobileAcc === 'corporate'}
              onClick={() => setMobileAcc((a) => (a === 'corporate' ? null : 'corporate'))}
              className="ds-mobile-acc-btn"
              style={isCorporateActive ? { color: 'var(--accent)', fontWeight: 600 } : undefined}
            >
              <span>Kurumsal</span>
              <ChevronDown
                size={18}
                aria-hidden="true"
                style={{
                  transform: mobileAcc === 'corporate' ? 'rotate(180deg)' : 'none',
                  transition: 'transform var(--transition-fast)',
                }}
              />
            </button>
            {mobileAcc === 'corporate' && (
              <div className="ds-mobile-acc-panel">
                {CORPORATE_LINKS.map((item) =>
                  item.external ? (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="ds-mobile-sub-link"
                    >
                      <span>{item.label}</span>
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleInternalLink(e, item.href)}
                      className="ds-mobile-sub-link"
                    >
                      <span>{item.label}</span>
                    </a>
                  ),
                )}
              </div>
            )}
          </nav>

          <div className="ds-mobile-drawer-footer">
            <Button
              variant="secondary"
              mobileFullWidth
              onClick={() => {
                setMobileOpen(false);
                if (onNavigate) onNavigate('/pro/connect');
                else window.location.assign('/pro/connect');
              }}
            >
              Pro Girişi
            </Button>
            <Button
              variant="primary"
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
        </div>
      )}
    </>
  );
};
