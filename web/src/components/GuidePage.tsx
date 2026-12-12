import React from 'react';
import { InlineLink } from './ui';

interface GuidePageProps {
  onNavigate: (path: string) => void;
}

const GUIDE_SECTIONS = [
  {
    id: 'baslangic',
    num: '1',
    title: 'Uygulamayı başlatma ve 9 haneli adres',
    body: [
      'AysDesk.exe kurulum gerektirmez. İndirdiğiniz dosyayı Windows 10 veya Windows 11 (64-bit) bilgisayarınızda çift tıklayarak çalıştırdığınızda uygulama ana ekranda 9 haneli benzersiz bir cihaz adresi üretir.',
      'Bu 9 haneli adres makine tanımlayıcısına bağlıdır; uygulamayı kapatıp açtığınızda veya otomatik güncelleme aldığınızda değişmez.',
    ],
  },
  {
    id: 'baglanma',
    num: '2',
    title: 'Masaüstünden veya tarayıcıdan bağlanma',
    body: [
      'Karşı bilgisayardaki 9 haneli kodu kendi AysDesk pencerenizdeki Hedef Adres kutusuna veya tarayıcıdan /connect sayfasındaki kod alanına yazarak Bağlan düğmesine basın.',
      'Masaüstü istemcisinde her bağlantı yeni bir sekmede açılır; sekmeyi pencere dışına sürükleyerek birden fazla uzak bilgisayarı yan yana izleyebilirsiniz.',
    ],
  },
  {
    id: 'onay-ve-parola',
    num: '3',
    title: 'Açık kullanıcı onayı ve gözetimsiz parola',
    body: [
      'Varsayılan olarak her gelen bağlantı isteğinde karşı ekranda Kabul Et, Engelle ve Reddet seçenekleri ile ön sohbet penceresi görünür. Kullanıcı onay vermeden görüntü aktarımı başlamaz.',
      'Kendi bilgisayarınıza onay beklemeden bağlanmak isterseniz Ayarlar bölümünden gözetimsiz erişim parolası belirleyebilirsiniz. İstenmeyen denemelere karşı dakikada en fazla 3 istek sınırı uygulanır.',
    ],
  },
  {
    id: 'kilit-ekrani',
    num: '4',
    title: 'Kilit ekranı, UAC ve Windows sistem servisi',
    body: [
      'Uzak bilgisayar kilitliyken veya Windows yönetici onayı (UAC) penceresi açıkken kontrol sağlayabilmek için Ayarlar ekranından isteğe bağlı Windows sistem servisini bir kez kurabilirsiniz.',
      'Servis etkin olduğunda oturum üst araç çubuğundaki Ctrl+Alt+Del kısayolu üzerinden uzak oturumun şifre ekranına erişebilirsiniz.',
    ],
  },
  {
    id: 'pano-ve-dosya',
    num: '5',
    title: 'Pano paylaşımı, çoklu monitör ve dosya aktarımı',
    body: [
      'Aktif oturum sırasında iki yönlü pano aktarımı çalışır; kopyaladığınız metin veya dosyalar karşı bilgisayara yapıştırılabilir. Ayrıca oturum üst çubuğundaki sohbet/dosya çekmecesinden sürükle-bırak ile dosya gönderebilirsiniz.',
      'Birden fazla ekranı olan bilgisayarlarda üst araç çubuğundan monitörler arasında anlık geçiş yapabilirsiniz.',
    ],
  },
];

export const GuidePage: React.FC<GuidePageProps> = ({ onNavigate }) => {
  return (
    <section className="ds-section" style={{ paddingTop: 'var(--space-48)', paddingBottom: 'var(--space-80)' }}>
      <div className="ds-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sol: İçindekiler */}
          <aside className="lg:col-span-4 lg:sticky" style={{ top: 'calc(var(--header-height) + 24px)' }}>
            <nav
              aria-label="Kullanım kılavuzu içindekiler"
              style={{
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-card)',
                backgroundColor: 'var(--bg-alt)',
                padding: 'var(--space-24)',
              }}
            >
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', marginBottom: '12px' }}>
                İçindekiler
              </div>
              <ol
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                {GUIDE_SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      style={{
                        fontSize: '14px',
                        color: 'var(--text-muted)',
                        textDecoration: 'none',
                        display: 'block',
                        padding: '4px 0',
                      }}
                    >
                      {s.num}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>

              <hr className="ds-divider" />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <InlineLink
                  href="/docs/aysdesk-sunucu-kurulum.pdf"
                  download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                  compact
                >
                  Sunucu Kurulum Kılavuzu (PDF)
                </InlineLink>
                <InlineLink
                  href="/faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/faq');
                  }}
                  compact
                >
                  Sık Sorulan Sorular
                </InlineLink>
              </div>
            </nav>
          </aside>

          {/* Sağ: Adım Adım Rehber */}
          <div className="lg:col-span-8">
            <h1 className="ds-h1">Kullanım Kılavuzu</h1>
            <p className="ds-body" style={{ marginTop: 'var(--space-16)', color: 'var(--text-muted)' }}>
              AysDesk masaüstü istemcisi ve tarayıcı bağlantısı üzerinden uzak oturum başlatma,
              onay yönetimi ve servis kurulumu için adım adım teknik rehber.
            </p>

            <div style={{ marginTop: 'var(--space-32)', borderTop: '1px solid var(--border)' }}>
              {GUIDE_SECTIONS.map((s) => (
                <article
                  key={s.id}
                  id={s.id}
                  style={{
                    padding: 'var(--space-32) 0',
                    borderBottom: '1px solid var(--border)',
                    scrollMarginTop: 'calc(var(--header-height) + 24px)',
                  }}
                >
                  <p className="ds-muted" style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: '6px' }}>
                    Adım {s.num}
                  </p>
                  <h2 className="ds-h2">{s.title}</h2>
                  {s.body.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="ds-body"
                      style={{ marginTop: 'var(--space-12)', maxWidth: '680px' }}
                    >
                      {paragraph}
                    </p>
                  ))}
                </article>
              ))}
            </div>

            <div
              style={{
                marginTop: 'var(--space-32)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 'var(--space-24)',
              }}
            >
              <InlineLink
                href="/downloads"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/downloads');
                }}
              >
                İndirmeler sayfasına git
              </InlineLink>
              <InlineLink
                href="/connect"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/connect');
                }}
              >
                Web&apos;den Bağlan ekranını aç
              </InlineLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
