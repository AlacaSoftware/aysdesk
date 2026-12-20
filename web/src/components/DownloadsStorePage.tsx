import React from 'react';
import { Check, Monitor, Paintbrush, Server, ShieldCheck } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Eyebrow,
  HeroVisual,
  InlineLink,
  Reveal,
  StickyMobileCta,
} from './ui';

interface DownloadsStorePageProps {
  latestVersion?: string;
  githubRepoUrl?: string;
  hasTemplateExe?: boolean;
  templateExeSizeBytes?: number;
  onNavigate: (path: string) => void;
}

function formatMb(bytes?: number): string | null {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const DownloadsStorePage: React.FC<DownloadsStorePageProps> = ({
  latestVersion,
  githubRepoUrl,
  hasTemplateExe,
  templateExeSizeBytes,
  onNavigate,
}) => {
  const versionText = `v${latestVersion || __APP_VERSION__}`;
  const sizeText = formatMb(templateExeSizeBytes);
  const repoUrl = githubRepoUrl || 'https://github.com/AlacaSoftware/aysdesk';
  const serverExeUrl = `${repoUrl}/releases/latest/download/aysdesk-server.exe`;
  const templateMissing = hasTemplateExe === false;

  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const secondaryPackages = [
    {
      id: 'pro',
      icon: ShieldCheck,
      name: 'AysDesk Professional',
      description: 'Destek ekipleri için müşteri klasörleri, rol bazlı yetkiler ve bağlantı günlükleri.',
      platform: 'Windows 10/11 (64-bit)',
      detailHref: '/pro',
      action: templateMissing ? (
        <Badge>Sürüm hazırlanıyor</Badge>
      ) : (
        <ButtonLink
          href="/api/download/pro"
          download="AysDeskPro.exe"
          variant="secondary"
          mobileFullWidth
        >
          İndir (.exe)
        </ButtonLink>
      ),
    },
    {
      id: 'custom',
      icon: Paintbrush,
      name: 'Özel Marka',
      description: 'Logo, uygulama adı ve kilitli sunucu adresi gömülü kurumunuza özel EXE oluşturun.',
      platform: 'Windows 10/11 (Web Oluşturucu)',
      detailHref: '/custom',
      action: (
        <Button variant="secondary" mobileFullWidth onClick={() => onNavigate('/custom')}>
          Marka Oluştur
        </Button>
      ),
    },
    {
      id: 'server',
      icon: Server,
      name: 'AysDesk Server',
      description: 'Sinyal ve aktarım servisini Windows Server veya Linux Docker altyapınızda barındırın.',
      platform: 'Windows Server · Linux Docker',
      detailHref: '/server',
      action: (
        <ButtonLink
          href={serverExeUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          mobileFullWidth
        >
          Sunucu İndir
        </ButtonLink>
      ),
    },
  ];

  return (
    <div>
      {/* 1. Hero + Downloads HeroVisual (#F1F5FF) */}
      <section className="ds-hero-band">
        <div className="ds-hero-circle" aria-hidden="true" />
        <div className="ds-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="ds-hero-grid">
            <div className="ds-hero-copy">
              <Eyebrow>Dağıtım paketleri</Eyebrow>
              <h1 className="ds-hero-h1">İndirmeler</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)', fontSize: '17px' }}>
                Kurulumsuz Windows masaüstü istemcisini, AysDesk Professional paketini veya kendi
                sunucunuz için dağıtım dosyalarını doğrudan indirin.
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
                  'Windows 10/11 (64-bit) — kurulum gerektirmez',
                  `Güncel paket sürümü: ${versionText}${sizeText ? ` · ${sizeText}` : ''}`,
                  'İsteğe bağlı Windows servisi ile kilit ekranı desteği',
                ].map((item) => (
                  <li
                    key={item}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}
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
                {templateMissing ? (
                  <Badge>Sürüm hazırlanıyor</Badge>
                ) : (
                  <ButtonLink
                    href="/api/download/standard"
                    download="AysDesk.exe"
                    variant="primary"
                    size="lg"
                    mobileFullWidth
                  >
                    İndir (AysDesk.exe)
                  </ButtonLink>
                )}
                <Button
                  variant="secondary"
                  size="lg"
                  mobileFullWidth
                  onClick={() => onNavigate('/connect')}
                >
                  Web&apos;den Bağlan
                </Button>
              </div>

              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                Dosya indirildikten sonra çift tıklayarak hemen çalıştırabilirsiniz.
              </p>
            </div>

            <div>
              <HeroVisual variant="downloads" version={versionText} sizeText={sizeText} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Tüm Paket Kartları (Beyaz) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
            <h2 className="ds-h2">Dağıtım paketleri</h2>
            <p className="ds-muted" style={{ marginTop: '8px' }}>
              İhtiyacınız olan istemci veya sunucu paketini seçin; ek kurulum sihirbazı gerekmez.
            </p>
          </div>

          <div
            className="ds-card ds-card-featured"
            style={{
              backgroundColor: 'var(--bg)',
              padding: 'var(--space-32)',
              gap: 'var(--space-24)',
              marginBottom: 'var(--space-32)',
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <Monitor size={24} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                  <h3 className="ds-h2" style={{ margin: 0 }}>AysDesk</h3>
                  <Badge tone="accent">Önerilen</Badge>
                </div>

                <p className="ds-body" style={{ maxWidth: '640px' }}>
                  Kurulum gerektirmeyen tek dosya ile uzak Windows bilgisayarlara hızla bağlanın veya
                  9 haneli kodunuzu paylaşarak destek alın.
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)', fontSize: '14px', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Check size={16} style={{ color: 'var(--success)' }} aria-hidden="true" />
                    Windows 10/11 (64-bit)
                  </span>
                  <span>Sürüm: {versionText}</span>
                  {sizeText && <span>Boyut: {sizeText}</span>}
                  <span>Dosya: AysDesk.exe</span>
                </div>
              </div>

              <div
                className="lg:col-span-4"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  gap: '12px',
                }}
              >
                {templateMissing ? (
                  <Badge>Sürüm hazırlanıyor</Badge>
                ) : (
                  <ButtonLink
                    href="/api/download/standard"
                    download="AysDesk.exe"
                    variant="secondary"
                    mobileFullWidth
                  >
                    AysDesk İndir ({versionText})
                  </ButtonLink>
                )}
                <div style={{ textAlign: 'center' }}>
                  <InlineLink href="/aysdesk" onClick={go('/aysdesk')} compact>
                    AysDesk özelliklerini incele
                  </InlineLink>
                </div>
              </div>
            </div>
          </div>

          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {secondaryPackages.map((pkg) => {
                const Icon = pkg.icon;
                return (
                  <article key={pkg.id} className="ds-card ds-card-interactive">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                      {pkg.id === 'pro' ? (
                        <img
                          src="/pro-icon.png?v=3"
                          alt="AysDesk Professional"
                          width={24}
                          height={24}
                          style={{ objectFit: 'contain', display: 'block' }}
                        />
                      ) : (
                        <Icon size={20} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                      )}
                      <span className="ds-muted">{versionText}</span>
                    </div>
                    <h3 className="ds-h3">{pkg.name}</h3>
                    <p className="ds-muted">{pkg.description}</p>
                    <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{pkg.platform}</div>
                    <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {pkg.action}
                      <InlineLink href={pkg.detailHref} onClick={go(pkg.detailHref)} compact>
                        İncele
                      </InlineLink>
                    </div>
                  </article>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Kılavuzlar ve Dokümanlar (#F1F5FF) */}
      <section className="ds-band-tint" style={{ borderBottom: 0 }}>
        <div className="ds-container">
          <div className="ds-prose">
            <h2 className="ds-h2" style={{ marginBottom: 'var(--space-16)' }}>
              Kılavuzlar ve dokümanlar
            </h2>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                borderTop: '1px solid var(--border)',
              }}
            >
              <li style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
                <InlineLink href="/guide" onClick={go('/guide')}>
                  Kullanım kılavuzu
                </InlineLink>
              </li>
              <li style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
                <InlineLink
                  href="/docs/aysdesk-sunucu-kurulum.pdf"
                  download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                >
                  Sunucu kurulum kılavuzu (PDF)
                </InlineLink>
              </li>
              <li style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
                <InlineLink href="/server" onClick={go('/server')}>
                  Kendi Sunucunuzda Kurulum
                </InlineLink>
              </li>
              <li style={{ borderBottom: '1px solid var(--border)', padding: '8px 0' }}>
                <InlineLink href="/products" onClick={go('/products')}>
                  Tüm ürünleri karşılaştır
                </InlineLink>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <StickyMobileCta
        onAction={() => {
          if (templateMissing) onNavigate('/products');
          else window.location.assign('/api/download/standard');
        }}
      />
    </div>
  );
};
