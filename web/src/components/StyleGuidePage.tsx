import React, { useEffect, useState } from 'react';
import { Download, Globe, Monitor, Server, ShieldCheck } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  CodeBlock,
  DataTable,
  Eyebrow,
  InlineLink,
  RadioGroup,
  SelectInput,
  SiteFooter,
  SiteHeader,
  TextInput,
  Textarea,
  type ThemePreference,
} from './ui';

interface StyleGuidePageProps {
  onNavigate?: (path: string) => void;
}

const COLOR_TOKENS = [
  { name: '--bg', hex: '#FFFFFF', role: 'Ana zemin' },
  { name: '--bg-alt', hex: '#F5F6F7', role: 'İkincil yüzey ve tablo başlığı' },
  { name: '--bg-dark', hex: '#1F2328', role: 'Alt bilgi (footer) ve kod bloğu' },
  { name: '--text', hex: '#1A1A1A', role: 'Birincil metin' },
  { name: '--text-muted', hex: '#5F6368', role: 'İkincil ve yardımcı metin' },
  { name: '--border', hex: '#E5E7EB', role: '1px ayırıcı çizgiler' },
  { name: '--accent', hex: '#2563EB', role: 'Tek marka vurgu rengi' },
  { name: '--accent-hover', hex: '#1D4FD8', role: 'Vurgu hover durumu' },
  { name: '--success', hex: '#15803D', role: 'Onay ikonu ve çevrimiçi noktası' },
  { name: '--danger', hex: '#B91C1C', role: 'Hata ve çıkış durumu' },
];

const PACKAGE_ROWS = [
  {
    id: 'std',
    packageName: 'AysDesk Masaüstü',
    target: 'Windows 10 / 11 (64-bit)',
    status: 'Ücretsiz',
    endpoint: '/api/download/standard',
  },
  {
    id: 'pro',
    packageName: 'AysDesk Professional',
    target: 'Windows 10 / 11 (64-bit)',
    status: 'Çevrimiçi',
    endpoint: '/api/download/pro',
  },
  {
    id: 'srv',
    packageName: 'AysDesk Server',
    target: 'Windows Server · Linux Docker',
    status: 'Çevrimiçi',
    endpoint: '/releases/latest/download/aysdesk-server.exe',
  },
];

const SAMPLE_SNIPPET = `docker compose -f /opt/aysdesk/docker-compose.yml up -d --build
curl -fsS https://aysdesk.com/api/status | jq '{latestVersion, hasTemplateExe}'`;

export const StyleGuidePage: React.FC<StyleGuidePageProps> = ({ onNavigate }) => {
  const [themePref, setThemePref] = useState<ThemePreference>('light');
  const [connectCode, setConnectCode] = useState('482 910 334');
  const [region, setRegion] = useState('tr-west');
  const [notes, setNotes] = useState('');
  const [allowUnattended, setAllowUnattended] = useState(true);
  const [lockScreenService, setLockScreenService] = useState(false);
  const [authMode, setAuthMode] = useState('approval');

  // /styleguide sayfası arama motorları tarafından dizine eklenmez (noindex)
  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    const prevContent = robotsMeta?.getAttribute('content') || 'index, follow';
    let created = false;
    let target = robotsMeta;
    if (!target) {
      target = document.createElement('meta');
      target.setAttribute('name', 'robots');
      document.head.appendChild(target);
      created = true;
    }
    target.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (created && target && target.parentNode) {
        target.parentNode.removeChild(target);
      } else if (target) {
        target.setAttribute('content', prevContent);
      }
    };
  }, []);

  const resolvedTheme = themePref;

  return (
    <div className="ds-root" data-ds-theme={resolvedTheme}>
      <SiteHeader currentPath="/styleguide" onNavigate={onNavigate} />

      <main style={{ flex: 1 }}>
        {/* 1. Giriş ve Renk Tokenları */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose">
              <Eyebrow>Tasarım sistemi · v1 · noindex</Eyebrow>
              <h1 className="ds-h1">AysDesk kurumsal arayüz ve bileşen rehberi</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                Açık zemin, tek vurgu rengi, gölgesiz 1px kenarlıklar ve yüksek okunabilirlik üzerine
                kurulu ortak bileşen seti. Tüm sayfalar aşağıdaki token ve kuralları doğrudan kullanır.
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
                <ButtonLink href="#buttons" variant="secondary" mobileFullWidth>
                  Bileşenlere git
                </ButtonLink>
                <InlineLink href="/downloads" onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/downloads');
                  }
                }}>
                  İndirmeler sayfasını aç
                </InlineLink>
              </div>
            </div>

            <hr className="ds-divider" />

            <h2 className="ds-h2" style={{ marginBottom: 'var(--space-24)' }}>
              Renk tokenları
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: 'var(--space-16)',
              }}
            >
              {COLOR_TOKENS.map((t) => (
                <div
                  key={t.name}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    padding: 'var(--space-16)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-12)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: t.hex,
                      border: '1px solid var(--border)',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '14px',
                        fontWeight: 500,
                      }}
                    >
                      {t.name}
                    </div>
                    <div className="ds-muted" style={{ fontSize: '14px' }}>
                      {t.hex} · {t.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Tipografi & Boşluk Ölçeği */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose">
              <Eyebrow>Tipografi ve satır genişliği</Eyebrow>
              <h2 className="ds-h2" style={{ marginBottom: 'var(--space-24)' }}>
                Başlık hiyerarşisi ve metin ölçeği
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}>
              <div>
                <p className="ds-muted" style={{ marginBottom: '4px' }}>
                  Eyebrow (13px · düz metin · büyük harf yok)
                </p>
                <Eyebrow>Uzak destek altyapısı</Eyebrow>
              </div>
              <div>
                <p className="ds-muted" style={{ marginBottom: '4px' }}>
                  H1 (Masaüstü 44px / Mobil 30px · ağırlık 600 · düz renk)
                </p>
                <div className="ds-h1">Anında bağlantı ve güvenli destek</div>
              </div>
              <div>
                <p className="ds-muted" style={{ marginBottom: '4px' }}>
                  H2 (Masaüstü 32px / Mobil 24px · ağırlık 600)
                </p>
                <div className="ds-h2">Kurumsal ağlarda kesintisiz erişim</div>
              </div>
              <div>
                <p className="ds-muted" style={{ marginBottom: '4px' }}>
                  H3 (20px · ağırlık 600)
                </p>
                <div className="ds-h3">Tek yürütülebilir dosya ile hızlı kurulum</div>
              </div>
              <div className="ds-prose">
                <p className="ds-muted" style={{ marginBottom: '4px' }}>
                  Gövde metni (16px · satır yüksekliği 1.6 · max 640px genişlik)
                </p>
                <p className="ds-body">
                  Kurumsal ekipler 9 haneli cihaz adresi veya önceden tanımlanmış erişim politikası ile
                  müşteri bilgisayarına bağlanabilir. Komut satırı örneği için{' '}
                  <code className="ds-inline-code">aysdesk.exe --connect</code> parametresi kullanılabilir.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Butonlar ve Bağlantılar */}
        <section id="buttons" className="ds-section">
          <div className="ds-container">
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
              <Eyebrow>Etkileşim elemanları</Eyebrow>
              <h2 className="ds-h2">Butonlar ve düz bağlantılar</h2>
              <p className="ds-muted" style={{ marginTop: 'var(--space-12)' }}>
                Her ekranda en fazla bir birincil aksiyon yer alır. İkincil eylemler çizgili buton
                veya ok işaretli düz bağlantı olarak sunulur.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 'var(--space-16)',
              }}
            >
              <Button variant="primary" mobileFullWidth>
                <Download size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>İndir</span>
              </Button>
              <Button variant="secondary" mobileFullWidth>
                Web&apos;den Bağlan
              </Button>
              <Button variant="secondary" disabled>
                Devre Dışı
              </Button>
              <InlineLink href="/guide" onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/guide');
                }
              }}>
                Kullanım kılavuzu
              </InlineLink>
            </div>
          </div>
        </section>

        {/* 4. Durum Etiketleri ve Kartlar */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
              <Eyebrow>İçerik blokları</Eyebrow>
              <h2 className="ds-h2">Durum etiketleri ve gölgesiz kartlar</h2>
              <p className="ds-muted" style={{ marginTop: 'var(--space-12)' }}>
                Etiketler yalnızca durum belirtir. Kartlar 1px kenarlık kullanır; tek renk çizgi
                ikon, başlık, en fazla iki cümlelik açıklama ve bir düz bağlantı içerir.
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-12)',
                marginBottom: 'var(--space-24)',
              }}
            >
              <Badge>Ücretsiz</Badge>
              <Badge status="online">Çevrimiçi</Badge>
              <Badge status="danger">Çevrimdışı</Badge>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: 'var(--space-24)',
              }}
            >
              <Card
                icon={Monitor}
                badge={<Badge>Ücretsiz</Badge>}
                title="AysDesk Masaüstü"
                description="Kurulum sihirbazı olmadan tek dosyayla çalışır. İki tarafta da 9 haneli adres üzerinden güvenli ekran paylaşımı sağlar."
                linkLabel="AysDesk detayları"
                linkHref="/aysdesk"
                onLinkClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/aysdesk');
                  }
                }}
              />
              <Card
                icon={ShieldCheck}
                badge={<Badge status="online">Çevrimiçi</Badge>}
                title="AysDesk Professional"
                description="Destek ekiplerinin cihaz listelerini klasörlerle yönetmesini sağlar. Şifreli erişim yetkileri rol bazlı olarak sınırlandırılır."
                linkLabel="Kurumsal çözümler"
                linkHref="/pro"
                onLinkClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/pro');
                  }
                }}
              />
              <Card
                icon={Server}
                iconMuted
                badge={<Badge>Self-Host</Badge>}
                title="AysDesk Server"
                description="Signaling ve relay katmanını kendi sunucunuza kurabilirsiniz. Tüm oturum trafiği kurum içi ağ politikanıza göre yönetilir."
                linkLabel="Sunucu kurulumu"
                linkHref="/server"
                onLinkClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/server');
                  }
                }}
              />
            </div>

            <hr className="ds-divider" />

            <div className="ds-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-12)' }}>
                <Globe size={20} strokeWidth={1.75} className="ds-card-icon" aria-hidden="true" />
                <h3 className="ds-h3">İç içe kart yerine çizgi ayracı</h3>
              </div>
              <p className="ds-muted">
                Aynı kapsayıcı içinde birden fazla bölüm gerekiyorsa yeni bir kart açmak yerine
                1px yatay ayırıcı çizgi kullanılır.
              </p>
              <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-12)', flexWrap: 'wrap' }}>
                <span className="ds-muted">Aktif sinyal sunucusu: wss://aysdesk.com/ws</span>
                <InlineLink href="/connect" compact onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/connect');
                  }
                }}>
                  Web&apos;den bağlan
                </InlineLink>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Form Elemanları */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
              <Eyebrow>Veri girişi</Eyebrow>
              <h2 className="ds-h2">Form elemanları</h2>
              <p className="ds-muted" style={{ marginTop: 'var(--space-12)' }}>
                Tüm giriş kutuları 44px yüksekliğe ve odak durumunda 2px vurgu dış çizgisine sahiptir.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="ds-prose"
              style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-24)' }}
            >
              <TextInput
                id="sg-code"
                label="Uzak masaüstü adresi"
                value={connectCode}
                onChange={(e) => setConnectCode(e.target.value)}
                placeholder="Örn: 482 910 334"
                hint="Bağlanılacak bilgisayarda görünen 9 haneli kodu girin."
              />

              <TextInput
                id="sg-error"
                label="Hata durumu örneği"
                defaultValue="1234"
                error="Geçerli bir 9 haneli cihaz kodu girilmelidir."
              />

              <SelectInput
                id="sg-region"
                label="Sunucu profili"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
              >
                <option value="tr-west">Türkiye · İstanbul (Birincil)</option>
                <option value="eu-central">Avrupa · Frankfurt (Yedek)</option>
                <option value="self-host">Kurum İçi Self-Host Sunucu</option>
              </SelectInput>

              <Textarea
                id="sg-notes"
                label="Destek notu"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Oturum öncesi kısa açıklama ekleyebilirsiniz..."
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Checkbox
                  id="sg-unattended"
                  label="Gözetimsiz şifre ile bağlantıya izin ver"
                  checked={allowUnattended}
                  onChange={(e) => setAllowUnattended(e.target.checked)}
                />
                <Checkbox
                  id="sg-service"
                  label="Kilit ekranı için Windows sistem servisini etkinleştir"
                  checked={lockScreenService}
                  onChange={(e) => setLockScreenService(e.target.checked)}
                />
              </div>

              <RadioGroup
                name="sg-auth-mode"
                legend="Varsayılan oturum politikası"
                value={authMode}
                onChange={setAuthMode}
                options={[
                  { value: 'approval', label: 'Her bağlantıda açık kullanıcı onayı iste' },
                  { value: 'password', label: 'Kayıtlı gözetimsiz parola ile bağlan' },
                ]}
              />

              <div>
                <Button type="submit" variant="secondary" mobileFullWidth>
                  Örnek ayarları uygula
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* 6. Tablo */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
              <Eyebrow>Veri listesi</Eyebrow>
              <h2 className="ds-h2">Tablo bileşeni</h2>
              <p className="ds-muted" style={{ marginTop: 'var(--space-12)' }}>
                Masaüstünde yatay 1px çizgili tablo olarak, dar mobil ekranlarda kart listesine
                dönüşerek taşma olmadan görüntülenir.
              </p>
            </div>

            <DataTable
              caption="AysDesk dağıtım paketleri"
              rows={PACKAGE_ROWS}
              columns={[
                { key: 'packageName', header: 'Paket' },
                { key: 'target', header: 'Hedef Platform' },
                {
                  key: 'status',
                  header: 'Durum',
                  render: (r) => (
                    <Badge status={r.status === 'Çevrimiçi' ? 'online' : 'neutral'}>
                      {r.status}
                    </Badge>
                  ),
                },
                {
                  key: 'endpoint',
                  header: 'Dağıtım Yolu',
                  render: (r) => <code className="ds-inline-code">{r.endpoint}</code>,
                },
              ]}
            />
          </div>
        </section>

        {/* 7. Kod Bloğu */}
        <section className="ds-section">
          <div className="ds-container">
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
              <Eyebrow>Teknik komutlar</Eyebrow>
              <h2 className="ds-h2">Kod bloğu</h2>
              <p className="ds-muted" style={{ marginTop: 'var(--space-12)' }}>
                Koyu zemin üzerinde sabit genişlikli yazı tipi, sağ üstte kopyalama butonu ve uzun
                satırlar için yatay kaydırma içerir.
              </p>
            </div>

            <CodeBlock code={SAMPLE_SNIPPET} language="bash" />
          </div>
        </section>
      </main>

      <SiteFooter
        themePreference={themePref}
        onThemeChange={setThemePref}
        onNavigate={onNavigate}
      />
    </div>
  );
};
