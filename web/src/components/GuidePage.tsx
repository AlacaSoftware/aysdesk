import React from 'react';
import {
  Button,
  Eyebrow,
  InlineLink,
  ScreenshotFrame,
} from './ui';

interface GuidePageProps {
  onNavigate: (path: string) => void;
}

const GUIDE_STEPS = [
  {
    num: 'Adım 1',
    title: 'Masaüstü istemcisini başlatın',
    desc: 'AysDesk.exe kurulum gerektirmez ve her cihaz için kalıcı 9 haneli benzersiz bir bağlantı kodu üretir.',
  },
  {
    num: 'Adım 2',
    title: 'Tarayıcıdan veya masaüstünden bağlanın',
    desc: 'Karşı bilgisayarda görünen 9 haneli adresi Web Bağlantısı alanına yazarak oturumu başlatabilirsiniz.',
  },
  {
    num: 'Adım 3',
    title: 'Onay veya gözetimsiz parola kullanın',
    desc: 'Bağlantılar varsayılan olarak açık kullanıcı onayı ister. Ayarlardan gözetimsiz erişim parolası tanımlayabilirsiniz.',
  },
  {
    num: 'Adım 4',
    title: 'Kilit ekranı ve çoklu sekme ile çalışın',
    desc: 'Windows sistem servisi kurulduğunda kilit ekranında Ctrl+Alt+Del gönderebilir, sekmeleri ayrı pencerelere sürükleyebilirsiniz.',
  },
];

export const GuidePage: React.FC<GuidePageProps> = ({ onNavigate }) => {
  return (
    <div>
      <section className="ds-section">
        <div className="ds-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose">
              <Eyebrow>Kullanım kılavuzu</Eyebrow>
              <h1 className="ds-h1">Uzak masaüstü bağlantı akışı</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                AysDesk hem masaüstü uygulaması hem de tarayıcı bağlantısı üzerinden WebRTC (DTLS)
                tabanlı uzak ekran kontrolü ve çift yönlü pano aktarımı sağlar.
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 'var(--space-16)',
                  marginTop: 'var(--space-24)',
                }}
              >
                <Button variant="primary" mobileFullWidth onClick={() => onNavigate('/downloads')}>
                  İndir
                </Button>
                <InlineLink
                  href="/connect"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/connect');
                  }}
                >
                  Web&apos;den Bağlan
                </InlineLink>
              </div>
            </div>

            <ScreenshotFrame
              src="/screenshots/connect-screen.png"
              alt="AysDesk bağlantı ekranı: 9 haneli oturum adresi paylaşımı ve kod girişi"
            />
          </div>
        </div>
      </section>

      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose">
            <h2 className="ds-h2" style={{ marginBottom: 'var(--space-24)' }}>
              Temel adımlar
            </h2>

            <ol
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                borderTop: '1px solid var(--border)',
              }}
            >
              {GUIDE_STEPS.map((s) => (
                <li
                  key={s.num}
                  style={{
                    padding: 'var(--space-24) 0',
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <p className="ds-muted" style={{ fontWeight: 500, marginBottom: '4px' }}>
                    {s.num}
                  </p>
                  <h3 className="ds-h3">{s.title}</h3>
                  <p className="ds-body" style={{ marginTop: 'var(--space-8)' }}>
                    {s.desc}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
};
