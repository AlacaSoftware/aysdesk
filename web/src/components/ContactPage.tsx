import React from 'react';
import { ExternalLink, Phone } from 'lucide-react';
import { InlineLink } from './ui';

interface ContactPageProps {
  onNavigate: (path: string) => void;
}

// TODO: Resmi kurumsal destek e-posta adresi ve fiziksel ofis adresi onaylandığında bu sayfaya
// e-posta / mailto bağlantısı ve açık adres eklenecektir. Şu aşamada yalnız doğrulanmış telefon ve
// resmi web siteleri gösterilir.
export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  return (
    <section className="ds-section" style={{ paddingTop: 'var(--space-48)', paddingBottom: 'var(--space-80)' }}>
      <div className="ds-container">
        <div style={{ maxWidth: '760px' }}>
          <h1 className="ds-h1">İletişim</h1>
          <p className="ds-body" style={{ marginTop: 'var(--space-16)', color: 'var(--text-muted)' }}>
            AysDesk kurulumu, AysDesk Professional ekip yönetimi veya kendi sunucunuzda devreye alma
            süreçleri için Alaca Yazılım ve AYS Yazılım ekibine doğrudan ulaşabilirsiniz.
          </p>

          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            style={{ marginTop: 'var(--space-32)' }}
          >
            <div className="ds-card">
              <Phone size={20} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
              <h2 className="ds-h3">Telefon hattı</h2>
              <p className="ds-muted">
                Kurumsal destek, sunucu kurulumu ve ekip hesabı talepleri için telefon hattımız:
              </p>
              <a
                href="tel:+902163546400"
                style={{
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--accent)',
                  textDecoration: 'none',
                  marginTop: '4px',
                }}
              >
                +90 216 354 6400
              </a>
            </div>

            <div className="ds-card">
              <h2 className="ds-h3">Kurumsal kanallar</h2>
              <p className="ds-muted">
                Alaca Yazılım ve AYS Yazılım Mühendisliği resmi iletişim kanalları:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
                <a
                  href="https://alacayazilim.com.tr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link"
                >
                  <span>alacayazilim.com.tr</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
                <a
                  href="https://www.aysyazilim.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link"
                >
                  <span>aysyazilim.com</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 'var(--space-48)',
              paddingTop: 'var(--space-24)',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 'var(--space-24)',
            }}
          >
            <InlineLink
              href="/faq"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
            >
              Sık Sorulan Sorular
            </InlineLink>
            <InlineLink
              href="/guide"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/guide');
              }}
            >
              Kullanım Kılavuzu
            </InlineLink>
            <InlineLink
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/about');
              }}
            >
              Hakkımızda
            </InlineLink>
          </div>
        </div>
      </div>
    </section>
  );
};
