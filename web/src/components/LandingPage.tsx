import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  Globe,
  KeyRound,
  Lock,
  Minus,
  Monitor,
  Paintbrush,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Eyebrow,
  FaqAccordion,
  InlineLink,
  PRODUCTS_CATALOG,
  Reveal,
  ScreenshotFrame,
  StickyMobileCta,
  type FaqEntry,
} from './ui';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

const HIGHLIGHT_BAND_ITEMS = [
  {
    icon: KeyRound,
    title: '9 haneli kod ile bağlantı',
    desc: 'Tek oturum adresiyle saniyeler içinde destek başlatın.',
  },
  {
    icon: Zap,
    title: 'Kurulum gerektirmez',
    desc: 'Windows istemcisi tek yürütülebilir dosya olarak çalışır.',
  },
  {
    icon: Globe,
    title: 'Tarayıcıdan bağlantı',
    desc: 'Ek yazılım yüklemeden doğrudan web ekranından bağlanın.',
  },
  {
    icon: Server,
    title: 'Kendi sunucunda barındırma',
    desc: 'Sinyal ve aktarım altyapısını kendi ağınızda yönetin.',
  },
];

const WHY_ITEMS = [
  {
    icon: Zap,
    title: 'Kurulumsuz kullanım',
    desc: 'Müşteriniz karmaşık kurulum adımlarıyla uğraşmaz; indirdiği dosyayı çalıştırıp 9 haneli kodu paylaşır.',
  },
  {
    icon: Server,
    title: 'Kendi sunucunda barındırma',
    desc: 'Docker Compose veya Windows Server paketiyle verilerinizi tamamen kurum ağınız içinde tutarsınız.',
  },
  {
    icon: KeyRound,
    title: 'Rol bazlı yetki',
    desc: 'Yalnızca yetkili yöneticiler kayıtlı cihaz şifrelerini görüntüleyip bağlantı loglarını denetleyebilir.',
  },
  {
    icon: Paintbrush,
    title: 'Özel marka (kendi logonla EXE)',
    desc: 'Kurum logosu, ürün adı ve sabit sunucu adresi gömülü özel istemci paketini webden üretin.',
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

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    title: 'İndir',
    desc: 'Tek dosya AysDesk istemcisini çalıştırın veya doğrudan Web’den Bağlan ekranını açın.',
  },
  {
    step: '2',
    title: 'Kodu paylaş',
    desc: 'Ekranda oluşan 9 haneli oturum adresini ya da Pro tek kullanımlık kurulum linkini iletin.',
  },
  {
    step: '3',
    title: 'Bağlan',
    desc: 'Onay veya kayıtlı erişim parolasıyla şifreli uzak masaüstü oturumunu anında başlatın.',
  },
];

const SECURITY_BULLETS = [
  'Canlı ekran ve kontrol trafiği WebRTC (DTLS) ile şifreli olarak iletilir.',
  'Sunucuda saklanan cihaz ve tek kullanımlık kurulum şifreleri AES-256-GCM ile korunur.',
  'Pro konsolunda sahip, yönetici (admin) ve destek kullanıcısı (agent) için rol bazlı yetki uygulanır.',
  'Bağlantı günlükleri yalnızca yönetici yetkisiyle ve zaman, süre, yöntem detaylarıyla izlenir.',
  'CIDR destekli IP izin listesi ve yalnızca yerel ağ (LAN-Only) modu sunucu tarafında zorunlu kılınabilir.',
];

// TODO: Gerçek müşteri ticari lisans veya kurumsal SLA detayları netleştiğinde "Ücretsiz mi?" ve "Destek" cevapları genişletilebilir.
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
      'Oturum sinyalleşmesi AysDesk sunucusu üzerinden kurulur; canlı görüntü ve kontrol akışı WebRTC (DTLS) ile peer-to-peer ya da ağ kısıtlarında yapılandırılmış aktarım kanalı üzerinden iletilir. Sunucu üzerinde kayıtlı cihaz parolaları ise AES-256-GCM ile şifrelenerek saklanır.',
  },
  {
    question: 'Kendi sunucuma kurabilir miyim?',
    answer:
      'Evet. AysDesk Server bileşenini Docker Compose ile Linux sunucunuza veya aysdesk-server.exe ile Windows Server ortamınıza kurarak tüm trafiği kendi altyapınızda barındırabilirsiniz.',
  },
  {
    question: 'Hangi işletim sistemleri destekleniyor?',
    answer:
      'Masaüstü istemcisi Windows 10 ve Windows 11 (64-bit) sistemlerde çalışır. Web’den Bağlan arayüzü ise güncel tarayıcılar üzerinden farklı işletim sistemlerinden erişilebilir; sunucu tarafı Linux Docker ve Windows Server destekler.',
  },
  {
    question: 'Kendi markamla dağıtabilir miyim?',
    answer:
      'Evet. Özel Marka Oluşturucu sayfasından firma adınızı, logonuzu, vurgu renginizi ve sunucu adresinizi belirleyip doğrudan kurumunuza özel derlenmiş Windows EXE dosyasını indirebilirsiniz.',
  },
  {
    question: 'Destek nasıl alırım?',
    answer:
      'Alaca Yazılım ve AYS Yazılım kurumsal destek hattı olan +90 216 354 6400 numarasından bize ulaşabilir veya Kullanım Kılavuzu ile Sunucu Kurulum PDF dokümanlarını inceleyebilirsiniz.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [compareExpanded, setCompareExpanded] = useState(false);

  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* 1. HERO (Açık Mavi-Gri #F1F5FF) */}
      <section className="ds-band-tint" style={{ borderTop: 0 }}>
        <div className="ds-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <Eyebrow>Alaca Yazılım · Kurumsal Uzak Masaüstü</Eyebrow>
              <h1 className="ds-hero-h1">Uzak masaüstü bağlantısı, kendi kontrolünüzde.</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)', maxWidth: '520px' }}>
                Windows bilgisayarlara kurulum gerektirmeden tarayıcıdan veya masaüstü istemcisiyle
                saniyeler içinde bağlanın. Müşterilerinizi tek merkezden yönetin ya da tüm altyapıyı
                kendi sunucunuzda çalıştırın.
              </p>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 'var(--space-12)',
                  marginTop: 'var(--space-24)',
                }}
              >
                <Button variant="primary" mobileFullWidth onClick={() => onNavigate('/downloads')}>
                  İndir
                </Button>
                <Button variant="secondary" mobileFullWidth onClick={() => onNavigate('/connect')}>
                  Web&apos;den Bağlan
                </Button>
              </div>

              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                Windows 10/11 · Kurulum gerektirmez · Ücretsiz bireysel kullanım
              </p>
            </div>

            <div className="lg:col-span-7">
              <ScreenshotFrame
                priority
                barTitle="aysdesk.com/connect"
                src="/screenshots/connect-screen.png"
                srcSet="/screenshots/connect-screen.png 1x, /screenshots/connect-screen@2x.png 2x"
                mobileSrc="/screenshots/connect-screen-mobile.png"
                mobileSrcSet="/screenshots/connect-screen-mobile.png 1x, /screenshots/connect-screen-mobile@2x.png 2x"
                alt="AysDesk Web'den Bağlan ekranı: 9 haneli oturum adresi ve kod girişi"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. SAYISAL / YETKİNLİK VURGU BANDI (Marka Mavisi #2563EB, Beyaz Yazı) */}
      <section className="ds-band-brand" aria-label="Temel yetenekler">
        <div className="ds-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HIGHLIGHT_BAND_ITEMS.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Icon size={24} strokeWidth={1.75} aria-hidden="true" style={{ color: '#ffffff' }} />
                <h2 className="ds-stat-title">{title}</h2>
                <p className="ds-muted" style={{ margin: 0 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ÖZELLİKLER (Beyaz Zemin, Zigzag, %58 Görsel) */}
      <section className="ds-band-white">
        <div
          className="ds-container"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-72)' }}
        >
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <Eyebrow>Çoklu oturum üretkenliği</Eyebrow>
                <h2 className="ds-marketing-h2">Aynı anda birden fazla bilgisayarı yönetin</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  Tek masaüstü penceresindeki sekmeler arasında geçiş yaparak farklı cihazlara
                  eşzamanlı destek verin. İhtiyaç duyduğunuz sekmeyi sürükleyip ayrı pencerede yan
                  yana çalıştırmaya devam edin.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-16) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {[
                    'Ayrılabilir sekmelerle yan yana çoklu ekran izleme',
                    'İki yönlü metin ve dosya pano aktarımı',
                    'Windows servisi ile kilit ekranında Ctrl+Alt+Del desteği',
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
                <div style={{ marginTop: 'var(--space-16)' }}>
                  <InlineLink href="/aysdesk" onClick={go('/aysdesk')}>
                    AysDesk masaüstü istemcisini incele
                  </InlineLink>
                </div>
              </div>
              <div className="lg:col-span-7">
                <ScreenshotFrame
                  barTitle="AysDesk Masaüstü — Çoklu Sekme"
                  src="/screenshots/desktop-tabs.png"
                  srcSet="/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x"
                  mobileSrc="/screenshots/desktop-tabs-mobile.png"
                  mobileSrcSet="/screenshots/desktop-tabs-mobile.png 1x, /screenshots/desktop-tabs-mobile@2x.png 2x"
                  alt="AysDesk masaüstü istemcisinde çoklu oturum sekmeleri"
                  caption="Aktif destek oturumları üst sekme çubuğunda listelenir ve ayrı pencereye taşınabilir."
                />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 lg:order-2">
                <Eyebrow>Destek operasyonları</Eyebrow>
                <h2 className="ds-marketing-h2">Müşteri cihazlarını tek panelden kontrol edin</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  Müşteri ve şube makinelerini alt klasörler halinde gruplayın, çevrimiçi durumu anlık
                  izleyin. Tek kullanımlık indirme linki ile kurulumdan hemen sonra cihazı müşteri
                  klasörüne kaydedin.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-16) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {[
                    'Klasör hiyerarşisi ve canlı çevrimiçi/çevrimdışı göstergesi',
                    'Yönetici yetkili şifre görünürlüğü ve bağlantı günlükleri',
                    'Harici ERP sistemleri için API anahtarı ve webhook uyumu',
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
                <div style={{ marginTop: 'var(--space-16)' }}>
                  <InlineLink href="/pro" onClick={go('/pro')}>
                    AysDesk Professional&apos;ı incele
                  </InlineLink>
                </div>
              </div>
              <div className="lg:col-span-7 lg:order-1">
                <ScreenshotFrame
                  barTitle="aysdesk.com/pro/connect"
                  src="/screenshots/pro-console.png"
                  srcSet="/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x"
                  mobileSrc="/screenshots/pro-console-mobile.png"
                  mobileSrcSet="/screenshots/pro-console-mobile.png 1x, /screenshots/pro-console-mobile@2x.png 2x"
                  alt="AysDesk Professional konsolu: müşteri klasörleri ve çevrimiçi cihaz listesi"
                  caption="Destek konsolunda müşteri klasörleri, çevrimiçi cihazlar ve tek tıkla bağlantı butonları yer alır."
                />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5">
                <Eyebrow>Altyapı egemenliği</Eyebrow>
                <h2 className="ds-marketing-h2">Bağlantı trafiğini kendi ağınızda barındırın</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  Sinyal ve aktarım sunucusunu Docker Compose veya Windows Server üzerinde şirket
                  içi sunucunuza kurun. Ayrı yönetim panelinden IP izin listesi ve yerel ağ modunu
                  anında yönetin.
                </p>
                <ul
                  style={{
                    listStyle: 'none',
                    padding: 0,
                    margin: 'var(--space-16) 0 0 0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {[
                    '8787 istemci portu ve şifreli 8788 yönetim konsolu',
                    'CIDR IP beyaz listesi ve yalnızca yerel ağ (LAN) kısıtı',
                    'Kendi alan adınızla Özel Marka istemci derleme',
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
                <div style={{ marginTop: 'var(--space-16)' }}>
                  <InlineLink href="/server" onClick={go('/server')}>
                    Kendi sunucunuzda kurulumu incele
                  </InlineLink>
                </div>
              </div>
              <div className="lg:col-span-7">
                <ScreenshotFrame
                  barTitle="AysDesk Server — Yönetim Paneli (:8788)"
                  src="/screenshots/server-admin.png"
                  srcSet="/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x"
                  mobileSrc="/screenshots/server-admin-mobile.png"
                  mobileSrcSet="/screenshots/server-admin-mobile.png 1x, /screenshots/server-admin-mobile@2x.png 2x"
                  alt="AysDesk sunucu yönetim paneli: aktif oturumlar ve IP güvenlik ayarları"
                  caption="Sunucu yönetim paneli çevrimiçi cihazları, aktif oturumları ve IP erişim kurallarını gösterir."
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. NEDEN AYSDESK (Tek Koyu #0F172A Bant) */}
      <section className="ds-band-dark">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-48)' }}>
              <Eyebrow>Neden AysDesk</Eyebrow>
              <h2 className="ds-marketing-h2">Karmaşık kurulumlar olmadan kurumsal kontrol</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {WHY_ITEMS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-16)',
                    paddingBottom: 'var(--space-24)',
                    borderBottom: '1px solid rgba(148, 163, 184, 0.22)',
                  }}
                >
                  <Icon
                    size={22}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    style={{ color: '#60a5fa', flexShrink: 0, marginTop: '3px' }}
                  />
                  <div>
                    <h3 className="ds-h3" style={{ color: '#ffffff' }}>
                      {title}
                    </h3>
                    <p className="ds-muted" style={{ marginTop: '8px' }}>
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'var(--space-32)' }}>
              <InlineLink href="/products" onClick={go('/products')} inverse>
                Detayları incele
              </InlineLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. ÇÖZÜMLER (Beyaz Zemin — 4 Kart + Açılır Karşılaştırma Tablosu) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Çözümler</Eyebrow>
              <h2 className="ds-marketing-h2">İhtiyacınıza uygun AysDesk sürümünü seçin</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {PRODUCTS_CATALOG.map((prod) => (
                <Card
                  key={prod.slug}
                  interactive
                  icon={prod.icon}
                  badge={prod.recommended ? <Badge tone="accent">Önerilen</Badge> : undefined}
                  title={prod.name}
                  description={prod.audience}
                  linkLabel="İncele"
                  linkHref={prod.href}
                  onLinkClick={go(prod.href)}
                >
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
                </Card>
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

      {/* 6. NASIL ÇALIŞIR (Açık Mavi-Gri #F1F5FF) */}
      <section className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-48)' }}>
              <Eyebrow>Nasıl çalışır</Eyebrow>
              <h2 className="ds-marketing-h2">Üç adımda uzak masaüstüne bağlanın</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <div
                  key={item.step}
                  style={{
                    backgroundColor: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    padding: 'var(--space-24)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '36px',
                      lineHeight: 1,
                      fontWeight: 600,
                      color: 'var(--accent)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.step}
                  </div>
                  <h3 className="ds-h3" style={{ marginTop: 'var(--space-16)' }}>
                    {item.title}
                  </h3>
                  <p className="ds-muted" style={{ marginTop: '8px' }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'var(--space-48)', maxWidth: '880px', marginInline: 'auto' }}>
              <ScreenshotFrame
                barTitle="AysDesk Masaüstü — Bağlantı Kartı"
                src="/screenshots/desktop-home.png"
                srcSet="/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x"
                mobileSrc="/screenshots/desktop-home-mobile.png"
                mobileSrcSet="/screenshots/desktop-home-mobile.png 1x, /screenshots/desktop-home-mobile@2x.png 2x"
                alt="AysDesk masaüstü istemcisi ana ekranında 9 haneli oturum adresi ve bağlan alanı"
                caption="Oturum adresi sol üstte gösterilir; karşı tarafın 9 haneli kodunu yazarak bağlantı isteği gönderilir."
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. GÜVEN VE KURUMSAL (Beyaz Zemin) */}
      {/* TODO: Müşteri referans logoları ve doğrulanmış müşteri yorumları sağlandığında bu bölüme eklenecek. */}
      <section id="kurumsal" className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-6">
                <Eyebrow>Güven ve kurumsal altyapı</Eyebrow>
                <h2 className="ds-marketing-h2">Alaca Yazılım ve AYS Yazılım mühendisliği</h2>
                <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                  AysDesk, kurumsal ERP ve teknik destek operasyonları için Alaca Yazılım ve AYS
                  Yazılım mühendislik ekipleri tarafından geliştirilmektedir. Kurumsal kurulum ve
                  entegrasyon sorularınız için ekibimizle doğrudan iletişime geçebilirsiniz.
                </p>
                <div style={{ marginTop: 'var(--space-24)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                    Kurumsal Destek ve Satış Hattı:{' '}
                    <a
                      href="tel:+902163546400"
                      style={{ color: 'var(--accent)', textDecoration: 'none' }}
                    >
                      +90 216 354 6400
                    </a>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-24)', marginTop: '4px' }}>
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
                <div
                  className="ds-card"
                  style={{ backgroundColor: 'var(--bg-alt)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Lock size={20} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <h3 className="ds-h3">Güvenlik mimarisi</h3>
                  </div>
                  <ul
                    style={{
                      listStyle: 'none',
                      padding: 0,
                      margin: '4px 0 0 0',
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
                          fontSize: '15px',
                          color: 'var(--text)',
                        }}
                      >
                        <ShieldCheck
                          size={18}
                          strokeWidth={1.75}
                          style={{ color: 'var(--success)', flexShrink: 0, marginTop: '3px' }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. SSS (Açık Mavi-Gri #F1F5FF) */}
      <section id="sss" className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Sık sorulan sorular</Eyebrow>
              <h2 className="ds-marketing-h2">Merak edilenler</h2>
            </div>
            <div style={{ maxWidth: '820px' }}>
              <FaqAccordion items={HOME_FAQS} idPrefix="home-faq" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. KAPANIŞ CTA BANDI (Marka Mavisi #2563EB, Beyaz Yazı) */}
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
              <h2 className="ds-marketing-h2">Uzak masaüstü bağlantısını bugün başlatın</h2>
              <p className="ds-muted" style={{ marginTop: '10px' }}>
                Tek dosya istemciyi indirerek veya web konsolundan saniyeler içinde oturum açın.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-16)' }}>
              <Button variant="inverse" mobileFullWidth onClick={() => onNavigate('/downloads')}>
                İndir
              </Button>
              <InlineLink href="tel:+902163546400" inverse>
                Satış ile iletişime geç
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      <StickyMobileCta onAction={() => onNavigate('/downloads')} />
    </div>
  );
};
