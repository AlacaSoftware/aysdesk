import React, { useState } from 'react';
import { Building2, Check, ImagePlus, Lock, Monitor, Paintbrush, Settings, Shield } from 'lucide-react';
import type { BrandingConfig } from '@aysdesk/shared';
import { DEFAULT_BRANDING } from '@aysdesk/shared';
import {
  Badge,
  Button,
  Checkbox,
  TextInput,
  Textarea,
} from './ui';
import { ProductDetailTemplate } from './ProductDetailTemplate';

interface Props {
  defaultServerUrl: string;
  defaultPublicKey: string;
  hasTemplateExe: boolean;
  latestVersion?: string;
  onNavigate: (path: string) => void;
}

const PRESET_COLORS = [
  '#2563EB',
  '#1D4FD8',
  '#0F766E',
  '#15803D',
  '#B91C1C',
  '#B45309',
  '#4338CA',
  '#1F2328',
];

export const CustomBuilderTab: React.FC<Props> = ({
  defaultServerUrl,
  defaultPublicKey,
  hasTemplateExe,
  latestVersion,
  onNavigate,
}) => {
  const versionInfo = `v${latestVersion || __APP_VERSION__}`;
  const [config, setConfig] = useState<BrandingConfig>({
    ...DEFAULT_BRANDING,
    accentColor: '#2563EB',
    serverUrl: defaultServerUrl,
    serverPublicKey: defaultPublicKey,
  });
  const [ipText, setIpText] = useState('');
  const [building, setBuilding] = useState(false);
  const [buildResult, setBuildResult] = useState<string | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, 256, 256);
          const ratio = Math.min(256 / img.width, 256 / img.height);
          const w = img.width * ratio;
          const h = img.height * ratio;
          ctx.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
          setConfig((prev) => ({ ...prev, logoDataUrl: canvas.toDataURL('image/png') }));
        } else {
          setConfig((prev) => ({ ...prev, logoDataUrl: rawUrl }));
        }
      };
      img.onerror = () => setConfig((prev) => ({ ...prev, logoDataUrl: rawUrl }));
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const computeSafeExeBase = () => {
    const trMap: Record<string, string> = {
      ç: 'c',
      Ç: 'C',
      ğ: 'g',
      Ğ: 'G',
      ı: 'i',
      İ: 'I',
      ö: 'o',
      Ö: 'O',
      ş: 's',
      Ş: 'S',
      ü: 'u',
      Ü: 'U',
    };
    const effectiveName =
      config.appName.trim() && config.appName.trim() !== 'AysDesk'
        ? config.appName.trim()
        : config.companyName.trim() && config.companyName.trim() !== 'Alaca Yazılım'
          ? config.companyName.trim()
          : config.appName.trim() || 'AysDeskCustom';
    return (
      effectiveName
        .split('')
        .map((c) => trMap[c] || c)
        .join('')
        .replace(/[^a-zA-Z0-9_-]+/g, '')
        .slice(0, 40) || 'AysDeskCustom'
    );
  };

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuilding(true);
    setBuildResult(null);

    try {
      const effectiveAppName =
        config.appName.trim() && config.appName.trim() !== 'AysDesk'
          ? config.appName.trim()
          : config.companyName.trim() && config.companyName.trim() !== 'Alaca Yazılım'
            ? config.companyName.trim()
            : config.appName.trim() || 'AysDesk';

      const payload: BrandingConfig = {
        ...config,
        appName: effectiveAppName,
        ipWhitelist: ipText
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/build-custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const mode = res.headers.get('X-AysDesk-Build-Mode') || 'config';
      const headerName = res.headers.get('X-AysDesk-Filename');
      const blob = await res.blob();
      const safeName = computeSafeExeBase();
      const filename =
        headerName || (mode === 'exe' ? `${safeName}.exe` : `${safeName}.aysdesk.json`);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setBuildResult(
        mode === 'exe'
          ? `${filename} üretildi ve indirildi.`
          : `${filename} indirildi. Windows şablonu sunucuda aktif edildiğinde tek EXE olarak üretilir.`,
      );
    } catch {
      setBuildResult('Oluşturma sırasında bir hata oluştu.');
    } finally {
      setBuilding(false);
    }
  };

  const interactiveBuilder = (
    <div id="custom-builder-form">
      <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
        <h2 className="ds-marketing-h2">Özel istemcinizi hemen oluşturun</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sol: Form */}
        <form onSubmit={handleBuild} className="lg:col-span-7 ds-card">
          <h3 className="ds-h3">1. Marka ve görünüm</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" style={{ marginTop: 'var(--space-8)' }}>
            <TextInput
              id="cb-app-name"
              label="Uygulama adı"
              value={config.appName}
              onChange={(e) => setConfig({ ...config, appName: e.target.value })}
              placeholder="Örn: FirmaDesk"
            />
            <TextInput
              id="cb-company-name"
              label="Firma veya kurum adı"
              value={config.companyName}
              onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
              placeholder="Örn: Örnek Holding A.Ş."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start" style={{ marginTop: 'var(--space-12)' }}>
            <div className="ds-field">
              <span className="ds-label">Logo yükle (PNG veya SVG)</span>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  height: '44px',
                  padding: '0 16px',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg-alt)',
                  color: 'var(--text)',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                <ImagePlus size={18} strokeWidth={1.75} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>{config.logoDataUrl ? 'Logoyu değiştir' : 'Dosya seç'}</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>

            <div className="ds-field">
              <span className="ds-label">İstemci vurgu rengi (önizleme)</span>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '10px',
                  minHeight: '44px',
                }}
              >
                {PRESET_COLORS.map((c) => {
                  const selected = config.accentColor.toLowerCase() === c.toLowerCase();
                  return (
                    <button
                      type="button"
                      key={c}
                      aria-label={`Vurgu rengi ${c}`}
                      aria-pressed={selected}
                      onClick={() => setConfig({ ...config, accentColor: c })}
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '9999px',
                        backgroundColor: c,
                        border: selected ? '2px solid var(--text)' : '1px solid var(--border)',
                        outline: selected ? '2px solid var(--bg)' : 'none',
                        outlineOffset: '-4px',
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          <hr className="ds-divider" style={{ margin: 'var(--space-16) 0' }} />

          <h3 className="ds-h3">2. Sunucu adresi ve güvenlik</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)', marginTop: 'var(--space-8)' }}>
            <TextInput
              id="cb-server-url"
              label="Sunucu adresi (IP veya alan adı)"
              value={config.serverUrl}
              onChange={(e) => setConfig({ ...config, serverUrl: e.target.value })}
              placeholder="wss://desk.ornekfirma.com"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '14px' }}
            />

            <Textarea
              id="cb-ip-whitelist"
              label="İzinli IP aralıkları (CIDR veya virgül ile)"
              rows={2}
              value={ipText}
              onChange={(e) => setIpText(e.target.value)}
              placeholder="Örn: 192.0.2.0/24 (Boş bırakılırsa herkese açık)"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', minHeight: '76px' }}
            />

            <div
              style={{
                borderTop: '1px solid var(--border)',
                paddingTop: 'var(--space-12)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <Checkbox
                id="cb-lock-server"
                label="Sunucu ayarlarını kilitle (kullanıcı uygulama içinden değiştiremez)"
                checked={config.lockServerConfig}
                onChange={(e) => setConfig({ ...config, lockServerConfig: e.target.checked })}
              />
              <Checkbox
                id="cb-lan-only"
                label="Yalnızca yerel ağ (LAN-Only) bağlantısına izin ver"
                checked={config.lanOnlyMode}
                onChange={(e) => setConfig({ ...config, lanOnlyMode: e.target.checked })}
              />
            </div>
          </div>

          {buildResult && (
            <div
              role="status"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-alt)',
                borderRadius: 'var(--radius)',
                padding: '12px 16px',
                fontSize: '14px',
                color: 'var(--text)',
              }}
            >
              <Check size={18} strokeWidth={2} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
              <span>{buildResult}</span>
            </div>
          )}

          <div style={{ paddingTop: 'var(--space-8)' }}>
            <Button type="submit" variant="secondary" disabled={building} mobileFullWidth>
              {building
                ? 'Oluşturuluyor...'
                : hasTemplateExe
                  ? `${computeSafeExeBase()}.exe İndir`
                  : `${computeSafeExeBase()} Paketi İndir`}
            </Button>
          </div>
        </form>

        {/* Sağ: Canlı Önizleme */}
        <div className="lg:col-span-5">
          <div className="ds-card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span className="ds-muted" style={{ fontWeight: 500 }}>
                Canlı istemci önizlemesi
              </span>
              <Badge status="online">Hazır</Badge>
            </div>

            <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <img
                  src={config.logoDataUrl || '/alaca-logo.svg'}
                  alt="İstemci logosu"
                  width={24}
                  height={24}
                  style={{ objectFit: 'contain', borderRadius: 'var(--radius-sm)' }}
                />
                <span style={{ fontSize: '15px', fontWeight: 600 }} className="truncate">
                  {config.appName || 'AysDesk'}
                </span>
              </div>
              <Settings size={18} strokeWidth={1.75} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
            </div>

            <div style={{ paddingTop: 'var(--space-8)' }}>
              <p className="ds-muted">Örnek oturum adresi</p>
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: '4px',
                }}
              >
                482 910 334
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                paddingTop: 'var(--space-8)',
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: '40px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '0 12px',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                  backgroundColor: 'var(--bg-alt)',
                }}
              >
                <Monitor size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>9 haneli adres</span>
              </div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  height: '40px',
                  padding: '0 16px',
                  borderRadius: 'var(--radius)',
                  border: `2px solid ${config.accentColor}`,
                  backgroundColor: 'transparent',
                  color: config.accentColor,
                  fontSize: '14px',
                  fontWeight: 600,
                }}
              >
                Bağlan
              </span>
            </div>

            <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '14px',
                color: 'var(--text-muted)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={16} strokeWidth={1.75} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px' }} className="truncate">
                  {config.serverUrl || 'wss://desk.ornekfirma.com'}
                </span>
              </div>
              {config.lockServerConfig && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lock size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Sunucu ayarı kilitli</span>
                </div>
              )}
              {config.lanOnlyMode && (
                <div>Yalnızca yerel ağ (LAN-Only) etkin</div>
              )}
              <div style={{ paddingTop: '4px' }}>
                {config.companyName || 'Alaca Yazılım'} · {config.poweredByText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ProductDetailTemplate
      slug="custom"
      productName="Özel Marka"
      eyebrow="Özel Marka Oluşturucu"
      title="Kendi logosuyla kurumsal istemci oluşturun"
      description="Uygulama adı, kurum logosu, renk teması ve sunucu güvenlik kurallarını tek seferde gömüp müşterilerinize markalı bir uzak masaüstü uygulaması dağıtın."
      checklist={[
        'Özel ürün adı, firma adı ve PNG/SVG logo',
        'Kilitli sunucu adresi ve ortak anahtar gömme',
        'Dahili CIDR IP beyaz listesi ve LAN-Only modu',
      ]}
      primaryAction={{
        label: 'Oluşturucuya İn',
        onClick: () => {
          document.getElementById('custom-builder-form')?.scrollIntoView({ behavior: 'smooth' });
        },
      }}
      secondaryButton={{
        label: 'Sunucu Kurulumunu İncele',
        onClick: () => onNavigate('/server'),
      }}
      metaLine={`Çıktı: FirmaAdiniz.exe · Şablon Sürümü: ${versionInfo}`}
      heroScreenshotBarTitle="Özel Marka Masaüstü İstemcisi"
      heroScreenshotLabel="ÖZEL MARKA – Firma adı ve logosuyla özelleştirilmiş istemci"
      heroScreenshotSrc="/screenshots/desktop-home.png"
      heroScreenshotSrcSet="/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x"
      mobileHeroScreenshotSrc="/screenshots/desktop-home-mobile.png"
      mobileHeroScreenshotSrcSet="/screenshots/desktop-home-mobile.png 1x, /screenshots/desktop-home-mobile@2x.png 2x"
      heroScreenshotAlt="Marka adı ve logosuyla özelleştirilmiş AysDesk masaüstü istemcisi"
      deviceComposition={{
        laptopSrc: '/screenshots/desktop-home.png',
        laptopSrcSet: '/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x',
        laptopAlt: 'Özel Marka ile özelleştirilmiş masaüstü istemcisi',
        phoneSrc: '/screenshots/connect-phone-portrait.png',
        phoneSrcSet: '/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x',
        phoneAlt: 'Marka adı görünen gelen bağlantı onay ekranı',
        monitorSrc: '/screenshots/session-toolbar.png',
        monitorSrcSet: '/screenshots/session-toolbar.png 1x, /screenshots/session-toolbar@2x.png 2x',
        monitorAlt: 'Özel marka oturum ve kontrol araç çubuğu',
      }}
      benefitStrip={[
        { icon: Paintbrush, title: '8 hazır vurgu rengi', desc: 'Kurumsal kimliğinize uyan rengi ve 256x256 logonuzu seçin.' },
        { icon: Building2, title: 'Firma adı ve pencere başlığı', desc: 'Kullanıcılar açılış ve onay ekranında kendi markanızı görür.' },
        { icon: Lock, title: 'Gömülü sunucu ve IP kilidi', desc: 'Sunucu adresini ve CIDR IP kısıtlarını EXE içine kilitleyin.' },
        { icon: Shield, title: 'Anında tek dosya üretim', desc: 'Formu gönderdiğinizde istemciniz /api/build-custom ile üretilir.' },
      ]}
      overlayChipText="Markalı EXE hazır · Sunucu adresi kilitli"
      onNavigate={onNavigate}
      interactiveSection={interactiveBuilder}
      features={[
        {
          eyebrow: 'Sıfır ayar dağıtımı',
          title: 'Kullanıcılarınız sunucu adresi yazmadan bağlansın',
          description:
            'Kurum içi ağ veya kendi AysDesk Server adresiniz doğrudan indirilen EXE dosyasına yerleştirilir. Sunucu ayarlarını kilitlediğinizde son kullanıcı bu yapılandırmayı değiştiremez.',
          bullets: [
            'Uygulama adı ve firma bilgisi gömülü açılış ekranı',
            'Yüklediğiniz logonun 256x256 masaüstü simgesine dönüştürülmesi',
            'Otomatik olarak sunucu ortak anahtarı eşleşmesi',
          ],
          screenshotBarTitle: 'Özel Marka — Bağlantı ve Ayarlar',
          screenshotLabel: 'MASAÜSTÜ GÖRÜNÜMÜ – Özel vurgu rengi ve kilitli sunucu',
          screenshotSrc: '/screenshots/desktop-tabs.png',
          screenshotSrcSet: '/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/desktop-tabs-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/desktop-tabs-mobile.png 1x, /screenshots/desktop-tabs-mobile@2x.png 2x',
          screenshotAlt: 'Özelleştirilmiş AysDesk çoklu sekme çalışma ekranı',
          caption: 'Oluşturulan EXE, standart masaüstü uygulamasının tüm sekme ve kilit ekranı yeteneklerini taşır.',
        },
        {
          eyebrow: 'Güvenli kabul akışı',
          title: 'Müşteri tarafında açık onay ile çalışın',
          description:
            'Markalı istemcinizi indiren müşterileriniz gelen bağlantı isteklerinde kabul etme, reddetme veya engelleme seçeneklerini kendi firmanızın adıyla görür.',
          bullets: [
            'Gelen bağlantı penceresinde kurum adı ve ön sohbet',
            'İsteğe bağlı gözetimsiz erişim parolası desteği',
            'Geçmiş sekmesinde şeffaf oturum takibi',
          ],
          screenshotBarTitle: 'Özel Marka — Gelen Bağlantı Onayı',
          screenshotLabel: 'MÜŞTERİ ONAYI – Markalı onay ve sohbet penceresi',
          screenshotSrc: '/screenshots/security-approval.png',
          screenshotSrcSet: '/screenshots/security-approval.png 1x, /screenshots/security-approval@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/security-approval-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/security-approval-mobile.png 1x, /screenshots/security-approval-mobile@2x.png 2x',
          screenshotAlt: 'Gelen bağlantı onay penceresi ve ön sohbet alanı',
          caption: 'Özel marka paketinde de kullanıcı onayı ve güvenlik kuralları eksiksiz korunur.',
        },
        {
          eyebrow: 'Oturum ve kilit ekranı',
          title: 'Tüm uzak kontrol araçları markalı pakette hazır gelir',
          description:
            'Özel Marka ile oluşturulan istemci çoklu monitör seçimi, Ctrl+Alt+Del gönderimi, dosya aktarımı ve iki yönlü pano desteğini eksiksiz sunar.',
          bullets: [
            'Üst oturum çubuğundan monitör değiştirme ve kısayollar',
            'Sohbet ve sürükle-bırak ile anlık dosya gönderimi',
            'Kendi sunucunuz üzerinden tam uyumlu sürüm güncellemeleri',
          ],
          screenshotBarTitle: 'Özel Marka — Oturum Kontrolü',
          screenshotLabel: 'OTURUM ÇUBUĞU – Çoklu monitör, dosya aktarımı ve kısayollar',
          screenshotSrc: '/screenshots/session-toolbar.png',
          screenshotSrcSet: '/screenshots/session-toolbar.png 1x, /screenshots/session-toolbar@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/session-toolbar-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/session-toolbar-mobile.png 1x, /screenshots/session-toolbar-mobile@2x.png 2x',
          screenshotAlt: 'Özel marka istemcisinde oturum araç çubuğu ve sohbet penceresi',
          caption: 'Müşteri tarafına dağıtılan özel EXE tüm oturum ve şifreleme standartlarını korur.',
        },
      ]}
      useCases={[
        {
          icon: Building2,
          title: 'Yazılım ve muhasebe evleri',
          description: 'Müşterilerinize genel araçlar yerine kendi firmanızın adıyla destek uygulaması indirtin.',
        },
        {
          icon: Paintbrush,
          title: 'Kurumsal marka bütünlüğü',
          description: 'Uygulama adı, logosu ve vurgu rengini kurumsal kimlik rehberinizle eşleştirin.',
        },
        {
          icon: Lock,
          title: 'Sıkı ağ güvenlik politikaları',
          description: 'Yalnızca ofis VPN veya yerel IP bloklarına izin veren EXE dosyalarını doğrudan üretin.',
        },
      ]}
      specs={[
        { id: 'format', label: 'Çıktı dosyası', value: 'Özel adlandırılmış Windows EXE (/api/build-custom)' },
        { id: 'logo', label: 'Logo desteği', value: 'PNG veya SVG (tarayıcıda 256x256 formatlanır)' },
        { id: 'lock', label: 'Yapılandırma kilidi', value: 'Sunucu adresi, ortak anahtar ve LAN/CIDR kuralları gömülebilir' },
        { id: 'platform', label: 'Hedef platform', value: 'Windows 10 / Windows 11 (64-bit)' },
      ]}
      faqs={[
        {
          question: 'Üretilen özel EXE sunucu güncellemelerini etkiler mi?',
          answer:
            'Sunucu ayarlarını kilitleyip kendi sunucu adresinizi gömdüğünüzde, özel istemciniz doğrudan belirttiğiniz sunucu üzerinden haberleşir.',
        },
        {
          question: 'Hangi logo formatlarını yükleyebilirim?',
          answer:
            'PNG veya SVG logo yükleyebilirsiniz. Tarayıcı yüklenen görseli otomatik olarak 256x256 çözünürlüğe sığdırarak istemci simgesi ve iç logo olarak hazırlar.',
        },
        {
          question: 'IP kısıtlaması girdiğimde ne olur?',
          answer:
            'Virgül veya satır sonuyla ayırdığınız IP adresleri veya CIDR blokları (ör. 192.0.2.0/24) dışındaki bağlantı istekleri kabul edilmez.',
        },
        {
          question: 'Şablon EXE hazır değilse ne indirilir?',
          answer:
            'Şablon EXE sunucuda derlenmemişse ayarları içeren bir .aysdesk.json yapılandırma paketi indirilir; sunucuda şablon hazır olduğunda doğrudan çalıştırılabilir .exe üretilir.',
        },
      ]}
      ctaTitle="Kendi markanızla uzak destek verin"
      ctaDescription="Yukarıdaki oluşturucudan özel EXE paketinizi hazırlayın ya da standart istemcileri inceleyin."
    />
  );
};
