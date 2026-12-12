import React from 'react';

export type ThemePreference = 'light' | 'dark';

export interface SiteFooterProps {
  themePreference: ThemePreference;
  onThemeChange: (next: ThemePreference) => void;
  onNavigate?: (path: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  themePreference,
  onThemeChange,
  onNavigate,
}) => {
  const handleInternal = (e: React.MouseEvent, path: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <footer className="ds-footer">
      <div className="ds-container">
        <div className="ds-footer-grid">
          <div>
            <h2 className="ds-footer-heading">AysDesk · Alaca Yazılım</h2>
            <p className="ds-footer-text">
              Alaca Yazılım ve AYS Yazılım mühendislik altyapısıyla geliştirilen kurumsal uzak
              masaüstü ve destek çözümü.
            </p>
          </div>

          <div>
            <h2 className="ds-footer-heading">Ürün ve Kullanım</h2>
            <ul className="ds-footer-list">
              <li>
                <a href="/aysdesk" onClick={(e) => handleInternal(e, '/aysdesk')} className="ds-footer-link">
                  Ürünler
                </a>
              </li>
              <li>
                <a href="/downloads" onClick={(e) => handleInternal(e, '/downloads')} className="ds-footer-link">
                  İndirmeler
                </a>
              </li>
              <li>
                <a href="/guide" onClick={(e) => handleInternal(e, '/guide')} className="ds-footer-link">
                  Kullanım Kılavuzu
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="ds-footer-heading">Kurumsal &amp; İletişim</h2>
            <ul className="ds-footer-list">
              <li>
                <a
                  href="https://alacayazilim.com.tr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-footer-link"
                >
                  alacayazilim.com.tr
                </a>
              </li>
              <li>
                <a
                  href="https://www.aysyazilim.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-footer-link"
                >
                  aysyazilim.com
                </a>
              </li>
              <li>
                <a href="tel:+902163546400" className="ds-footer-link">
                  +90 216 354 6400
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="ds-footer-heading">Görünüm</h2>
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

        <div className="ds-footer-bottom">
          <span>Powered by AysDesk</span>
          <span>Alaca Yazılım · AYS Yazılım</span>
        </div>
      </div>
    </footer>
  );
};
