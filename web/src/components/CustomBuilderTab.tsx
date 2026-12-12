import React, { useState } from 'react';
import { Check, ImagePlus, Lock, Monitor, Settings, Shield } from 'lucide-react';
import type { BrandingConfig } from '@aysdesk/shared';
import { DEFAULT_BRANDING } from '@aysdesk/shared';
import {
  Badge,
  Button,
  Checkbox,
  Eyebrow,
  TextInput,
  Textarea,
} from './ui';

interface Props {
  defaultServerUrl: string;
  defaultPublicKey: string;
  hasTemplateExe: boolean;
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
}) => {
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
      // Yüklenen logoyu Windows .exe ikonu üretimi için 256x256 PNG formatına dönüştür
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

  return (
    <section className="ds-section">
      <div className="ds-container">
        <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
          <Eyebrow>Özel Marka Oluşturucu</Eyebrow>
          <h1 className="ds-h1">Kendi markanızla özel istemci oluşturun</h1>
          <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
            Uygulama adı, logo, sunucu adresi ve ağ kısıtlamalarını belirleyip kurumunuza özel
            çalıştırılabilir istemciyi doğrudan indirin. Ayarlar derleme sırasında dosya içine gömülür.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sol: Form */}
          <form onSubmit={handleBuild} className="lg:col-span-7 ds-card">
            <h2 className="ds-h3">1. Marka ve görünüm</h2>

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

            <h2 className="ds-h3">2. Sunucu adresi ve güvenlik</h2>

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
              <Button type="submit" variant="primary" disabled={building} mobileFullWidth>
                {building
                  ? 'Oluşturuluyor...'
                  : hasTemplateExe
                    ? `${computeSafeExeBase()}.exe İndir`
                    : `${computeSafeExeBase()} Paketi İndir`}
              </Button>
            </div>
          </form>

          {/* Sağ: Canlı Önizleme (Gölgesiz düz çerçeve) */}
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
    </section>
  );
};
