import React, { useState } from 'react';
import {
  Activity,
  Briefcase,
  Check,
  ChevronDown,
  FolderTree,
  Globe,
  Headphones,
  KeyRound,
  Laptop,
  Lock,
  Minus,
  Server,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  Eyebrow,
  FaqAccordion,
  HeroVisual,
  InlineLink,
  PRODUCTS_CATALOG,
  Reveal,
  ScreenshotFrame,
  ScreenshotPlaceholder,
  StickyMobileCta,
  type FaqEntry,
} from './ui';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

const TRUST_STATEMENTS = [
  {
    icon: KeyRound,
    title: '9 haneli kodla bağlantı',
    desc: 'Tek oturum adresi paylaşarak saniyeler içinde uzak erişim başlatın.',
  },
  {
    icon: Zap,
    title: 'Kurulum gerektirmez',
    desc: 'Windows istemcisi tek yürütülebilir (.exe) dosya olarak hemen açılır.',
  },
  {
    icon: Globe,
    title: 'Tarayıcıdan bağlanın',
    desc: 'Ek yazılım yüklemeden doğrudan web üzerinden oturum yönetin.',
  },
  {
    icon: Server,
    title: 'Kendi sunucunuzda barındırın',
    desc: 'Tüm sinyal ve aktarım altyapısını şirket ağınız içinde çalıştırın.',
  },
];

const TEAM_SCENARIOS = [
  {
    id: 'support',
    label: 'BT Destek',
    icon: Headphones,
    headline: 'Müşteri taleplerini tek konsoldan yanıtlayın',
    bullets: [
      'Müşteri ve şube cihazlarını klasör ağacında düzenli yönetin',
      'Tek kullanımlık kurulum linki ile cihazları doğrudan listenize kaydedin',
      'Admin yetkili Bağlantı Geçmişi ile kimin ne kadar süre bağlandığını izleyin',
    ],
    linkLabel: "AysDesk Professional'ı incele",
    href: '/pro',
    src: '/screenshots/pro-console.png',
    srcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
    mobileSrc: '/screenshots/pro-console-mobile.png',
    mobileSrcSet: '/screenshots/pro-console-mobile.png 1x, /screenshots/pro-console-mobile@2x.png 2x',
    barTitle: 'aysdesk.com/pro/connect',
    alt: 'BT destek ekipleri için AysDesk Professional cihaz yönetim paneli',
  },
  {
    id: 'accounting',
    label: 'Muhasebe ve Ofis',
    icon: Briefcase,
    headline: 'Birden fazla şube ve ERP ekranını yan yana izleyin',
    bullets: [
      'Aynı pencere içinde birden fazla oturumu sekmeler halinde açık tutun',
      'İstediğiniz oturum sekmesini dışarı sürükleyip yan yana pencereye taşıyın',
      'Kopyalanan belge ve metinleri iki yönlü pano ile hızla aktarın',
    ],
    linkLabel: 'Çoklu sekme özelliklerini gör',
    href: '/aysdesk',
    src: '/screenshots/desktop-tabs.png',
    srcSet: '/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x',
    mobileSrc: '/screenshots/desktop-tabs-mobile.png',
    mobileSrcSet: '/screenshots/desktop-tabs-mobile.png 1x, /screenshots/desktop-tabs-mobile@2x.png 2x',
    barTitle: 'AysDesk Masaüstü — Sekmeler',
    alt: 'Muhasebe ve ofis bilgisayarları için yan yana çoklu oturum ekranı',
  },
  {
    id: 'remote',
    label: 'Uzaktan Çalışma',
    icon: Laptop,
    headline: 'Ofisteki bilgisayarınıza her yerden güvenle bağlanın',
    bullets: [
      'Gözetimsiz erişim parolası ile onay beklemeden kendi makinenize bağlanın',
      'Windows sistem servisi sayesinde kilit ekranı ve Ctrl+Alt+Del kontrolünü kullanın',
      'Gelen bağlantılarda kabul, ret veya engelleme tercihlerini anında uygulayın',
    ],
    linkLabel: "AysDesk'i incele",
    href: '/aysdesk',
    src: '/screenshots/security-approval.png',
    srcSet: '/screenshots/security-approval.png 1x, /screenshots/security-approval@2x.png 2x',
    mobileSrc: '/screenshots/security-approval-mobile.png',
    mobileSrcSet: '/screenshots/security-approval-mobile.png 1x, /screenshots/security-approval-mobile@2x.png 2x',
    barTitle: 'AysDesk — Erişim Onayı & Güvenlik',
    alt: 'Uzaktan çalışma için güvenli bağlantı onayı ve ön sohbet ekranı',
  },
  {
    id: 'sysadmin',
    label: 'Sistem Yöneticileri',
    icon: Terminal,
    headline: 'Ağ politikalarınızı ve markalı istemcilerinizi yönetin',
    bullets: [
      '8788 portundaki yönetim konsolundan aktif oturumları ve eşleşmeleri izleyin',
      'CIDR destekli IP beyaz listesi ve yalnızca yerel ağ (LAN-Only) kısıtlaması uygulayın',
      'Kendi logonuz ve kilitli sunucu adresinizle Özel Marka EXE derleyin',
    ],
    linkLabel: 'Sunucu kurulumunu incele',
    href: '/server',
    src: '/screenshots/server-admin.png',
    srcSet: '/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x',
    mobileSrc: '/screenshots/server-admin-mobile.png',
    mobileSrcSet: '/screenshots/server-admin-mobile.png 1x, /screenshots/server-admin-mobile@2x.png 2x',
    barTitle: 'AysDesk Server — Yönetim (:8788)',
    alt: 'Sistem yöneticileri için AysDesk Server yönetim ve güvenlik ekranı',
  },
];

const VALUE_HIGHLIGHTS = [
  {
    value: '9 haneli',
    label: 'Kodla eşleşme',
    desc: 'Kurulum gerektirmeden sabit makine veya web adresiyle bağlantı.',
  },
  {
    value: '256 bit',
    label: 'AES-256-GCM parola saklama',
    desc: 'Sunucuda saklanan kayıtlı cihaz ve tek kullanımlık kurulum parolalarını korur.',
  },
  {
    value: 'DTLS',
    label: 'WebRTC oturum şifrelemesi',
    desc: 'Canlı ekran görüntüsü ve klavye/fare aktarımında WebRTC (DTLS) şifreli oturum.',
  },
  {
    value: '8 renk',
    label: 'Özel marka teması',
    desc: 'Firma logosu ve seçtiğiniz kurumsal vurgu rengiyle EXE derleme.',
  },
];

const COMPARISON_MATRIX: Array<{
  feature: string;
  aysdesk: boolean | string;
  pro: boolean | string;
  server: boolean | string;
  custom: boolean | string;
}> = [
  { feature: 'Kurulum gerekli mi', aysdesk: 'Hayır (tek EXE)', pro: 'Hayır (tek EXE)', server: 'Sunucu kurulumu', custom: 'Hayır (özel EXE)' },
  { feature: 'Web bağlantısı', aysdesk: true, pro: true, server: true, custom: true },
  { feature: 'Cihaz yönetimi', aysdesk: 'Favoriler ve sonlar', pro: true, server: 'Aktif oturumlar', custom: 'Favoriler ve sonlar' },
  { feature: 'Rol bazlı yetki', aysdesk: false, pro: true, server: 'Admin oturumu', custom: false },
  { feature: 'Özel marka', aysdesk: false, pro: false, server: false, custom: true },
  { feature: 'Kendi sunucu', aysdesk: false, pro: true, server: true, custom: true },
];

const SECURITY_BULLETS = [
  'Canlı ekran ve kontrol akışı WebRTC (DTLS) ile şifreli olarak taşınır.',
  'Sunucuda saklanan cihaz parolaları ve kurulum linkleri AES-256-GCM ile korunur.',
  'Pro konsolunda sahip, yönetici (admin) ve kullanıcı (agent) rol yetkileri ayrılır.',
  'CIDR IP beyaz listesi ve yalnızca yerel ağ (LAN-Only) modu doğrudan sunucuda uygulanır.',
];

// TODO: Gerçek müşteri ticari lisans veya kurumsal SLA detayları netleştiğinde "Ücretsiz mi?" ve "Destek" cevapları güncellenecek.
const HOME_FAQS: FaqEntry[] = [
  {
    question: 'Kurulum gerekiyor mu?',
    answer:
      'Hayır. Standart AysDesk ve AysDesk Professional Windows bilgisayarlarda tek yürütülebilir (.exe) dosya olarak kurulum gerektirmeden çalışır. Kilit ekranı (Ctrl+Alt+Del) yönetimi gerektiğinde isteğe bağlı Windows sistem servisi etkinleştirilebilir.',
  },
  {
    question: 'Ücretsiz mi?',
    answer:
      'AysDesk açık kaynaklı olarak geliştirilmektedir ve bireysel standart uzak masaüstü bağlantıları için ücretsiz kullanılabilir.',
  },
  {
    question: 'Verilerim nereden geçiyor?',
    answer:
      'Oturum sinyalleşmesi AysDesk sunucusu üzerinden kurulur; canlı görüntü ve kontrol akışı WebRTC (DTLS) ile şifrelenir. Sunucu üzerinde kayıtlı cihaz parolaları AES-256-GCM ile saklanır.',
  },
  {
    question: 'Kendi sunucuma kurabilir miyim?',
    answer:
      'Evet. AysDesk Server bileşenini Docker Compose ile Linux sunucunuza veya aysdesk-server.exe ile Windows Server ortamınıza kurarak tüm trafiği kendi altyapınızda barındırabilirsiniz.',
  },
  {
    question: 'Hangi işletim sistemleri destekleniyor?',
    answer:
      'Masaüstü istemcisi Windows 10 ve Windows 11 (64-bit) sistemlerde çalışır. Web’den Bağlan arayüzü güncel tarayıcılardan erişilebilir; sunucu tarafı Linux Docker ve Windows Server destekler.',
  },
  {
    question: 'Kendi markamla dağıtabilir miyim?',
    answer:
      'Evet. Özel Marka Oluşturucu sayfasından firma adınızı, logonuzu, vurgu renginizi ve sunucu adresinizi belirleyip doğrudan kurumunuza özel Windows EXE dosyasını indirebilirsiniz.',
  },
  {
    question: 'Destek nasıl alırım?',
    answer:
      'Alaca Yazılım ve AYS Yazılım kurumsal destek hattı olan +90 216 354 6400 numarasından bize ulaşabilir veya Kullanım Kılavuzu ile Sunucu Kurulum PDF dokümanlarını inceleyebilirsiniz.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [activeTeamId, setActiveTeamId] = useState<string>(TEAM_SCENARIOS[0].id);
  const [compareExpanded, setCompareExpanded] = useState(false);

  const activeTeam = TEAM_SCENARIOS.find((t) => t.id === activeTeamId) || TEAM_SCENARIOS[0];

  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* 1. HERO (5fr/6fr >=1024px, H1 <= 3 satır, Home'a özel HeroVisual) */}
      <section className="ds-hero-band">
        <div className="ds-hero-circle" aria-hidden="true" />
        <div className="ds-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="ds-hero-grid">
            <div className="ds-hero-copy">
              <Eyebrow>Alaca Yazılım · Kurumsal Uzak Masaüstü</Eyebrow>
              <h1 className="ds-hero-h1">Uzak masaüstü, kendi kontrolünüzde</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)', fontSize: '17px' }}>
                Windows bilgisayarlara kurulum gerektirmeden tarayıcıdan veya masaüstü istemcisiyle
                saniyeler içinde bağlanın. İsterseniz tüm altyapıyı kendi sunucunuzda barındırın.
              </p>

              <ul
                style={{
                  listStyle: 'none',
                  margin: 'var(--space-24) 0 0 0',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                {[
                  'Windows 10/11 (64-bit) ve güncel web tarayıcıları',
                  'Kurulum gerektirmeyen tek dosya istemci',
                  'WebRTC (DTLS) ile şifrelenmiş oturum bağlantısı',
                ].map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '15px',
                      color: 'var(--text)',
                    }}
                  >
                    <Check
                      size={18}
                      strokeWidth={2}
                      style={{ color: 'var(--success)', flexShrink: 0 }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="ds-hero-actions">
                <Button
                  variant="primary"
                  size="lg"
                  mobileFullWidth
                  onClick={() => onNavigate('/downloads')}
                >
                  İndir
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  mobileFullWidth
                  onClick={() => onNavigate('/connect')}
                >
                  Web&apos;den Bağlan
                </Button>
              </div>

              {/* TODO: Lisans modeli (ücretsiz bireysel / ticari kapsam) netleştirildiğinde bu not güncellenecek. */}
              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                Windows 10/11 · Kurulum gerektirmez · Kendi sunucunuzda barındırılabilir
              </p>
            </div>

            <div>
              <HeroVisual variant="home" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. GÜVEN / YETKİNLİK ŞERİDİ (Beyaz Zemin) */}
      {/* TODO: Gerçek müşteri referans logoları sağlandığında gri tonlu tek satır logo şeridi eklenecek. */}
      <section className="ds-band-white" aria-label="Temel yetkinlikler">
        <div className="ds-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {TRUST_STATEMENTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Icon size={28} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <h2 className="ds-stat-title" style={{ color: 'var(--text)' }}>
                  {title}
                </h2>
                <p className="ds-muted" style={{ fontSize: '15px' }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3A. ÖZELLİK BLOK A (Açık Mavi-Gri #F1F5FF, Sol %60 Büyük Cihaz Görseli + Sağ Metin) */}
      <section className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <ScreenshotFrame
                  barTitle="AysDesk Masaüstü — Çoklu Sekme"
                  src="/screenshots/desktop-tabs.png"
                  srcSet="/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x"
                  mobileSrc="/screenshots/desktop-tabs-mobile.png"
                  mobileSrcSet="/screenshots/desktop-tabs-mobile.png 1x, /screenshots/desktop-tabs-mobile@2x.png 2x"
                  alt="Aynı anda birden fazla uzak bilgisayara bağlı sekmeli AysDesk penceresi"
                />
              </div>
              <div className="lg:col-span-5">
                <Eyebrow>Çoklu oturum üretkenliği</Eyebrow>
                <h2 className="ds-marketing-h2">Aynı anda birden fazla bilgisayarı yönetin</h2>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-24) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {[
                    'Ayrılabilir sekmelerle farklı cihazları yan yana pencerelerde izleyin.',
                    'Metin ve kopyalanan dosyaları iki yönlü pano üzerinden anında aktarın.',
                    'Windows servisi ile kilit ekranında Ctrl+Alt+Del gönderip oturum açın.',
                  ].map((pt) => (
                    <li
                      key={pt}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '16px' }}
                    >
                      <Check
                        size={18}
                        strokeWidth={2}
                        style={{ color: 'var(--success)', flexShrink: 0, marginTop: '4px' }}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 'var(--space-24)' }}>
                  <InlineLink href="/aysdesk" onClick={go('/aysdesk')}>
                    AysDesk özelliklerini incele
                  </InlineLink>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3B. ÖZELLİK BLOK B (Tam Genişlik Marka Mavisi #2563EB + Alt Bandı Taşan Görsel) */}
      <section className="ds-band-overflow-top">
        <div className="ds-container">
          <Reveal>
            <div style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
              <Eyebrow>AysDesk Professional</Eyebrow>
              <h2 className="ds-marketing-h2">Destek ekibinizi tek merkezde toplayın</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8" style={{ marginTop: 'var(--space-48)' }}>
              {[
                {
                  icon: FolderTree,
                  title: 'Klasörlü cihaz ağacı',
                  desc: 'Müşteri ve şube makinelerini alt klasörlerde toplayıp çevrimiçi durumunu anlık görün.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Rol bazlı erişim ve log',
                  desc: 'Yalnızca yetkili yöneticiler cihaz parolalarını ve bağlantı geçmişini denetler.',
                },
                {
                  icon: KeyRound,
                  title: 'Tek kullanımlık kurulum linki',
                  desc: 'Müşteriye özel indirme linkiyle cihazı ilk açılışta ilgili klasöre otomatik kaydedin.',
                },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Icon size={22} strokeWidth={1.75} style={{ color: '#ffffff' }} aria-hidden="true" />
                  <h3 className="ds-h3">{title}</h3>
                  <p className="ds-muted" style={{ margin: 0 }}>
                    {desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="ds-band-overflow-visual" style={{ maxWidth: '1040px', marginInline: 'auto' }}>
              <ScreenshotFrame
                barTitle="aysdesk.com/pro/connect"
                src="/screenshots/pro-console.png"
                srcSet="/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x"
                mobileSrc="/screenshots/pro-console-mobile.png"
                mobileSrcSet="/screenshots/pro-console-mobile.png 1x, /screenshots/pro-console-mobile@2x.png 2x"
                alt="AysDesk Professional merkezi cihaz ve müşteri yönetim paneli"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3C. ÖZELLİK BLOK C (Beyaz Zemin, Ters Zigzag + Üzerine Bindirilmiş Bilgi Kartı) */}
      <section className="ds-band-white ds-band-after-overflow">
        <div className="ds-container">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <Eyebrow>Altyapı egemenliği</Eyebrow>
                <h2 className="ds-marketing-h2">Tüm bağlantı trafiğini kendi ağınızda yönetin</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  Sinyal sunucusunu Docker Compose veya tek Windows Server dosyasıyla kendi
                  sunucunuza kurun. Şirket içi erişimi IP beyaz listesi ve yerel ağ moduyla koruyun.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-16) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  {[
                    '8788 portunda dahili sunucu yönetim paneli',
                    'CIDR IP beyaz listesi ve yalnızca yerel ağ (LAN) kısıtı',
                    'Kendi alan adınızla Özel Marka istemci üretimi',
                  ].map((pt) => (
                    <li
                      key={pt}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}
                    >
                      <Check size={17} strokeWidth={2} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 'var(--space-24)' }}>
                  <InlineLink href="/server" onClick={go('/server')}>
                    Sunucu kurulumunu incele
                  </InlineLink>
                </div>
              </div>

              <div className="lg:col-span-7" style={{ position: 'relative' }}>
                <ScreenshotFrame
                  barTitle="AysDesk Server — Yönetim Paneli (:8788)"
                  src="/screenshots/server-admin.png"
                  srcSet="/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x"
                  mobileSrc="/screenshots/server-admin-mobile.png"
                  mobileSrcSet="/screenshots/server-admin-mobile.png 1x, /screenshots/server-admin-mobile@2x.png 2x"
                  alt="AysDesk Server yönetim konsolu ve aktif oturum listesi"
                />
                <div className="ds-overlay-chip">
                  <Activity size={18} strokeWidth={2} style={{ color: 'var(--success)' }} aria-hidden="true" />
                  <span>Bağlantı kuruldu · 3 cihaz çevrimiçi</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. KULLANIM SENARYOLARI (Sekmeli, Açık Mavi-Gri #F1F5FF) */}
      <section className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto var(--space-32)' }}>
              <Eyebrow>Kullanım senaryoları</Eyebrow>
              <h2 className="ds-marketing-h2">Her ekip için</h2>
            </div>

            <div
              role="tablist"
              aria-label="Ekip kullanım senaryoları"
              style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                paddingBottom: '4px',
                justifyContent: 'flex-start',
              }}
              className="md:justify-center"
            >
              {TEAM_SCENARIOS.map((tab) => {
                const Icon = tab.icon;
                const isSelected = tab.id === activeTeam.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTeamId(tab.id)}
                    className={`ds-btn ${isSelected ? 'ds-btn-primary' : 'ds-btn-secondary'}`.trim()}
                  >
                    <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div
              key={activeTeam.id}
              role="tabpanel"
              className="ds-tab-pane grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              style={{ marginTop: 'var(--space-48)' }}
            >
              <div className="lg:col-span-5">
                <h3 className="ds-h2" style={{ color: 'var(--text)' }}>
                  {activeTeam.headline}
                </h3>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-24) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {activeTeam.bullets.map((b) => (
                    <li
                      key={b}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '16px' }}
                    >
                      <Check
                        size={18}
                        strokeWidth={2}
                        style={{ color: 'var(--success)', flexShrink: 0, marginTop: '4px' }}
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ marginTop: 'var(--space-24)' }}>
                  <InlineLink href={activeTeam.href} onClick={go(activeTeam.href)}>
                    {activeTeam.linkLabel}
                  </InlineLink>
                </div>
              </div>

              <div className="lg:col-span-7">
                <ScreenshotFrame
                  barTitle={activeTeam.barTitle}
                  src={activeTeam.src}
                  srcSet={activeTeam.srcSet}
                  mobileSrc={activeTeam.mobileSrc}
                  mobileSrcSet={activeTeam.mobileSrcSet}
                  alt={activeTeam.alt}
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. BÜYÜK DEĞER BANDI (Koyu Bant #0F172A — Tek Koyu Bölüm) */}
      <section className="ds-band-dark" aria-label="Doğrulanabilir teknik değerler">
        <div className="ds-container">
          <Reveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {VALUE_HIGHLIGHTS.map((item) => (
                <div
                  key={item.value}
                  style={{
                    borderTop: '1px solid rgba(148, 163, 184, 0.25)',
                    paddingTop: 'var(--space-24)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div className="ds-big-value" style={{ color: '#ffffff' }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 600, color: '#93c5fd', marginTop: '4px' }}>
                    {item.label}
                  </div>
                  <p className="ds-muted" style={{ margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. ÜRÜN KARTLARI (4 Kart, Üstte 16:10 Ekran Görüntüsü, Beyaz Zemin) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-48)' }}>
              <Eyebrow>Ürün ailesi</Eyebrow>
              <h2 className="ds-marketing-h2">İhtiyacınıza uygun AysDesk sürümünü seçin</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {PRODUCTS_CATALOG.map((prod) => (
                <article
                  key={prod.slug}
                  className={`ds-card ds-card-interactive ${prod.recommended ? 'ds-card-featured' : ''}`.trim()}
                  style={{ padding: 'var(--space-16)' }}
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
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'top center',
                        display: 'block',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '4px 8px 8px 8px', flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 className="ds-h3">{prod.name}</h3>
                      {prod.recommended && <Badge tone="accent">Önerilen</Badge>}
                    </div>

                    <p className="ds-muted">{prod.audience}</p>

                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: '4px 0 12px 0',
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

                    <div style={{ marginTop: 'auto' }}>
                      <Button
                        variant="secondary"
                        mobileFullWidth
                        style={{ width: '100%' }}
                        onClick={() => onNavigate(prod.href)}
                      >
                        İncele
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div style={{ marginTop: 'var(--space-32)' }}>
              <button
                type="button"
                aria-expanded={compareExpanded}
                aria-controls="home-compare-panel"
                onClick={() => setCompareExpanded((v) => !v)}
                className="ds-btn ds-btn-secondary"
              >
                <span>Tüm farkları karşılaştır</span>
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  style={{
                    transform: compareExpanded ? 'rotate(180deg)' : 'none',
                    transition: 'transform var(--transition-fast)',
                  }}
                />
              </button>

              {compareExpanded && (
                <div
                  id="home-compare-panel"
                  className="ds-table-scroll ds-table-sticky-col"
                  style={{ marginTop: 'var(--space-24)' }}
                >
                  <table className="ds-table">
                    <caption className="sr-only">AysDesk ürün özellikleri karşılaştırması</caption>
                    <thead>
                      <tr>
                        <th>Özellik</th>
                        <th>AysDesk</th>
                        <th>Professional</th>
                        <th>Server</th>
                        <th>Özel Marka</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPARISON_MATRIX.map((row) => (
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
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. İNSAN / KULLANIM BAĞLAMI VE KURUMSAL GÜVENCE (Açık Mavi #F1F5FF) */}
      {/* TODO: Lisanslı gerçek insan/ekip fotoğrafları eklendiğinde aşağıdaki iki 16:10 placeholder alanı doldurulacak. */}
      <section id="kurumsal" className="ds-band-tint">
        <div
          className="ds-container"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-72)' }}
        >
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <Eyebrow>Gerçek destek operasyonları</Eyebrow>
                <h2 className="ds-marketing-h2">Alaca Yazılım ve AYS Yazılım mühendisliği</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  AysDesk, kurumsal ERP ve teknik destek ekipleri için Alaca Yazılım ve AYS Yazılım
                  tarafından geliştirilmektedir. Kurumsal geçiş ve sunucu kurulumu için destek
                  hattımızdan doğrudan bilgi alabilirsiniz.
                </p>
                <div style={{ marginTop: 'var(--space-24)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                    Kurumsal Destek ve Satış:{' '}
                    <a href="tel:+902163546400" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                      +90 216 354 6400
                    </a>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-24)' }}>
                    <InlineLink href="https://alacayazilim.com.tr" target="_blank" rel="noopener noreferrer">
                      alacayazilim.com.tr
                    </InlineLink>
                    <InlineLink href="https://www.aysyazilim.com/" target="_blank" rel="noopener noreferrer">
                      aysyazilim.com
                    </InlineLink>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <ScreenshotPlaceholder
                  label="LİSANSLI STOK FOTOĞRAF: ofis ortamında destek uzmanı"
                  sublabel="16:10 kullanım bağlamı fotoğrafı alanı (TODO)"
                />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 lg:order-2">
                <Eyebrow>Güvenlik ve saha erişimi</Eyebrow>
                <h2 className="ds-marketing-h2">Onaylı erişim ve şifreli veri iletimi</h2>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-24) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  {SECURITY_BULLETS.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        fontSize: '16px',
                        color: 'var(--text)',
                      }}
                    >
                      <Lock
                        size={18}
                        strokeWidth={1.75}
                        style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '4px' }}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6 lg:order-1">
                <ScreenshotPlaceholder
                  label="LİSANSLI STOK FOTOĞRAF: dizüstü veya mobil cihazdan bağlanan saha çalışanı"
                  sublabel="16:10 kullanım bağlamı fotoğrafı alanı (TODO)"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. SSS (Beyaz Zemin) */}
      <section id="sss" className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Sık sorulan sorular</Eyebrow>
              <h2 className="ds-marketing-h2">Merak edilenler</h2>
            </div>
            <div style={{ maxWidth: '840px' }}>
              <FaqAccordion items={HOME_FAQS} idPrefix="home-faq" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. KAPANIŞ CTA BANDI (Marka Mavisi #2563EB) */}
      <section className="ds-band-brand" data-cta-band="true">
        <div className="ds-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-32)',
            }}
          >
            <div className="ds-prose">
              <h2 className="ds-marketing-h2">Uzak masaüstü bağlantısını bugün başlatın</h2>
              <p className="ds-muted" style={{ marginTop: '12px', fontSize: '18px' }}>
                Tek dosya istemciyi indirerek veya web üzerinden saniyeler içinde oturum açın.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-24)' }}>
              <Button variant="inverse" size="lg" mobileFullWidth onClick={() => onNavigate('/downloads')}>
                İndir
              </Button>
              <InlineLink href="tel:+902163546400" inverse>
                Satış ile iletişim
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      <StickyMobileCta onAction={() => onNavigate('/downloads')} />
    </div>
  );
};
