import React from 'react';
import { ExternalLink } from 'lucide-react';
import { InlineLink } from './ui';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <section className="ds-section" style={{ paddingTop: 'var(--space-48)', paddingBottom: 'var(--space-80)' }}>
      <div className="ds-container">
        <div style={{ maxWidth: '760px' }}>
          <h1 className="ds-h1">Hakkımızda</h1>
          <p className="ds-body" style={{ marginTop: 'var(--space-16)', color: 'var(--text-muted)' }}>
            AysDesk, Alaca Yazılım ve AYS Yazılım Mühendisliği bünyesinde geliştirilen, kurumsal
            teknik destek ve şirket içi BT operasyonları için tasarlanmış uzak masaüstü platformudur.
          </p>

          <div
            style={{
              marginTop: 'var(--space-32)',
              paddingTop: 'var(--space-32)',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-24)',
            }}
          >
            <div>
              <h2 className="ds-h2">Alaca Yazılım ve AYS Yazılım Mühendisliği</h2>
              <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                Kurumsal iş yazılımları, ERP entegrasyonları ve saha destek altyapıları geliştiren
                mühendislik ekibimiz, uzak erişim süreçlerinde dış bulut bağımlılığını ortadan
                kaldırmak ve destek ekiplerinin tüm bağlantıları denetlenebilir biçimde yönetmesini
                sağlamak amacıyla AysDesk’i geliştirmiştir.
              </p>
            </div>

            <div>
              <h2 className="ds-h2">Teknik yaklaşımımız</h2>
              <ul
                style={{
                  margin: 'var(--space-12) 0 0 0',
                  paddingLeft: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  fontSize: '16px',
                  lineHeight: 1.6,
                }}
              >
                <li>
                  Kurulum gerektirmeyen tek dosya Windows istemcisi ve tarayıcı tabanlı erişim.
                </li>
                <li>
                  Canlı ekran ve kontrol akışında WebRTC (DTLS) şifrelemesi; sunucuda saklanan
                  kayıtlı cihaz ve tek kullanımlık kurulum linki parolalarında AES-256-GCM koruması.
                </li>
                <li>
                  Docker Compose veya Windows Server ile tamamen kendi altyapınızda barındırılabilir
                  sunucu mimarisi.
                </li>
                <li>
                  Destek ekipleri için rol bazlı erişim kontrolü (Sahip, Yönetici, Kullanıcı) ve
                  yalnız yetkili yöneticilerin inceleyebildiği bağlantı geçmişi.
                </li>
              </ul>
            </div>

            <div
              style={{
                paddingTop: 'var(--space-24)',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-24)',
                alignItems: 'center',
              }}
            >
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
              <InlineLink
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/contact');
                }}
              >
                İletişim sayfasına git
              </InlineLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
