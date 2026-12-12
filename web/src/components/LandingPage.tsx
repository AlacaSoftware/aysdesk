import React from 'react';
import { KeyRound, Monitor, Server, ShieldCheck } from 'lucide-react';
import {
  Button,
  DataTable,
  Eyebrow,
  InlineLink,
  ScreenshotFrame,
} from './ui';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: 'WebRTC (DTLS) ile şifreli aktarım' },
  { icon: Monitor, text: 'Kurulum gerektirmeyen tek dosya' },
  { icon: Server, text: 'Kendi sunucunuzda barındırma' },
  { icon: KeyRound, text: 'Rol bazlı erişim yetkisi' },
];

const PRODUCT_ROWS = [
  {
    id: 'aysdesk',
    name: 'AysDesk',
    audience: 'Bireysel kullanıcılar ve anlık destek',
    highlight: 'Tek dosya ile kurulumsuz uzak masaüstü erişimi',
    href: '/aysdesk',
  },
  {
    id: 'pro',
    name: 'AysDesk Professional',
    audience: 'Teknik destek ve BT ekipleri',
    highlight: 'Klasörlü cihaz ağacı, rol yetkisi ve ERP bağlantısı',
    href: '/pro',
  },
  {
    id: 'custom',
    name: 'Özel Marka',
    audience: 'Kurumsal yazılım ve destek firmaları',
    highlight: 'Firma logosu ve kilitli sunucu adresiyle özel EXE',
    href: '/custom',
  },
  {
    id: 'server',
    name: 'AysDesk Server',
    audience: 'Altyapısını kendi yöneten kurumlar',
    highlight: 'Docker veya Windows üzerinde kapalı ağ barındırma',
    href: '/server',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div>
      {/* 1. Hero & Güven Şeridi */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose">
              <Eyebrow>Alaca Yazılım</Eyebrow>
              <h1 className="ds-h1">Uzak masaüstü bağlantısı, kendi kontrolünüzde.</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                AysDesk, Windows bilgisayarlara ek kurulum gerektirmeden tarayıcıdan veya masaüstü
                istemcisiyle bağlanmanızı sağlar. Oturumlar açık kullanıcı onayı ya da tanımlı erişim
                parolasıyla yönetilir, altyapıyı isterseniz kendi sunucunuzda çalıştırabilirsiniz.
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
                <InlineLink href="/connect" onClick={go('/connect')}>
                  Web&apos;den Bağlan
                </InlineLink>
              </div>

              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                Windows 10/11 · Kurulum gerektirmez
              </p>
            </div>

            <ScreenshotFrame
              src="/screenshots/connect-screen.png"
              alt="AysDesk bağlantı ekranı: 9 haneli oturum adresi ve kod girişi"
            />
          </div>

          <div
            style={{
              marginTop: 'var(--space-48)',
              paddingTop: 'var(--space-24)',
              borderTop: '1px solid var(--border)',
            }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {TRUST_ITEMS.map(({ icon: Icon, text }) => (
              <div
                key={text}
                style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-12)' }}
              >
                <Icon
                  size={20}
                  strokeWidth={1.75}
                  style={{ color: 'var(--accent)', flexShrink: 0 }}
                  aria-hidden="true"
                />
                <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text)' }}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Özellikler (Dönüşümlü / Zigzag) */}
      <section className="ds-section">
        <div className="ds-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-72)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose">
              <h2 className="ds-h3">Çoklu sekme ve yan yana pencere</h2>
              <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                Aynı anda birden fazla uzak bilgisayarı tek penceredeki sekmeler içinde yönetebilirsiniz.
                İhtiyaç duyduğunuz oturum sekmesini dışarı sürükleyip ayrı pencerede yan yana
                izlemeye devam edebilirsiniz.
              </p>
              <div style={{ marginTop: 'var(--space-16)' }}>
                <InlineLink href="/aysdesk" onClick={go('/aysdesk')}>
                  AysDesk
                </InlineLink>
              </div>
            </div>
            <ScreenshotFrame
              src="/screenshots/desktop-tabs.png"
              alt="AysDesk masaüstü istemcisi çoklu sekme ve ayrılmış oturum pencereleri"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose lg:order-2">
              <h2 className="ds-h3">Rol bazlı yetki ve cihaz yönetimi</h2>
              <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                Müşteri ve şube cihazlarını klasörler altında düzenleyip çevrimiçi durumlarını
                anlık görebilirsiniz. Sunucuda saklanan cihaz ve tek kullanımlık bağlantı şifreleri
                AES-256-GCM ile korunur; canlı oturum trafiği ise WebRTC (DTLS) ile şifrelenir.
              </p>
              <div style={{ marginTop: 'var(--space-16)' }}>
                <InlineLink href="/pro" onClick={go('/pro')}>
                  AysDesk Professional
                </InlineLink>
              </div>
            </div>
            <div className="lg:order-1">
              <ScreenshotFrame
                src="/screenshots/pro-console.png"
                alt="AysDesk Professional konsolu: müşteri klasörleri ve çevrimiçi cihaz listesi"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose">
              <h2 className="ds-h3">Kendi sunucunuzda barındırma</h2>
              <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                Sinyal ve aktarım katmanını Docker Compose veya Windows Server üzerinde kendi
                altyapınıza kurabilirsiniz. IP izin listesi ve yalnızca yerel ağ modu ile bağlantıları
                kurum politikanıza göre sınırlandırabilirsiniz.
              </p>
              <div style={{ marginTop: 'var(--space-16)' }}>
                <InlineLink href="/server" onClick={go('/server')}>
                  Kendi Sunucunuzda Kurulum
                </InlineLink>
              </div>
            </div>
            <ScreenshotFrame
              src="/screenshots/server-admin.png"
              alt="AysDesk sunucu yönetim paneli: aktif oturumlar ve IP erişim kuralları"
            />
          </div>
        </div>
      </section>

      {/* 3. Ürün Karşılaştırma Tablosu */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
            <Eyebrow>Ürün ailesi</Eyebrow>
            <h2 className="ds-h2">Kullanımınıza göre doğru sürümü seçin</h2>
          </div>

          <DataTable
            caption="AysDesk ürün karşılaştırması"
            rows={PRODUCT_ROWS}
            columns={[
              {
                key: 'name',
                header: 'Ürün',
                render: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span>,
              },
              { key: 'audience', header: 'Kimin için' },
              { key: 'highlight', header: 'Öne çıkan' },
              {
                key: 'href',
                header: 'Bağlantı',
                render: (r) => (
                  <InlineLink href={r.href} onClick={go(r.href)} compact>
                    İncele
                  </InlineLink>
                ),
              },
            ]}
          />
        </div>
      </section>

      {/* 4. Kurumsal Güvence */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose">
            <Eyebrow>Kurumsal güvence</Eyebrow>
            <h2 className="ds-h2">Alaca Yazılım ve AYS Yazılım mühendisliği</h2>
            <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
              AysDesk, kurumsal ERP ve teknik destek operasyonları için Alaca Yazılım ve AYS Yazılım
              mühendislik ekipleri tarafından geliştirilmektedir. Destek ve kurumsal entegrasyon
              soruları için +90 216 354 6400 numarasından ulaşabilirsiniz.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-24)',
                marginTop: 'var(--space-16)',
              }}
            >
              <InlineLink href="https://alacayazilim.com.tr" target="_blank" rel="noopener noreferrer">
                alacayazilim.com.tr
              </InlineLink>
              <InlineLink href="https://www.aysyazilim.com/" target="_blank" rel="noopener noreferrer">
                aysyazilim.com
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Son CTA Bandı */}
      <section className="ds-section" style={{ backgroundColor: 'var(--bg-alt)' }}>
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
            <p className="ds-h3" style={{ maxWidth: '640px' }}>
              AysDesk&apos;i indirip ilk uzak masaüstü oturumunuzu hemen başlatın.
            </p>
            <Button variant="primary" mobileFullWidth onClick={() => onNavigate('/downloads')}>
              İndir
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
