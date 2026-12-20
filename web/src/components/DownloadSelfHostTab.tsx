import React from 'react';
import { Building, Cpu, Lock, Network, Server, ShieldCheck } from 'lucide-react';
import { CodeBlock, DataTable, Eyebrow } from './ui';
import { ProductDetailTemplate } from './ProductDetailTemplate';

interface Props {
  serverStatus: {
    publicKey: string;
    githubRepoUrl: string;
    hasTemplateExe: boolean;
    latestVersion?: string;
  } | null;
  onGoCustomBuilder: () => void;
  onNavigate: (path: string) => void;
}

const PORT_ROWS = [
  {
    id: 'portal',
    port: '8787',
    service: 'İstemci, WebSocket sinyali ve API',
    description: 'Masaüstü uygulamaları ile tarayıcı bağlantılarının iletişim kurduğu ana porttur.',
  },
  {
    id: 'admin',
    port: '8788',
    service: 'Sunucu yönetim paneli',
    description: 'İlk açılış parolasıyla korunan aktif oturum izleme ve IP erişim ayarı ekranıdır.',
  },
];

export const DownloadSelfHostTab: React.FC<Props> = ({
  serverStatus,
  onGoCustomBuilder,
  onNavigate,
}) => {
  const githubUrl = serverStatus?.githubRepoUrl || 'https://github.com/AlacaSoftware/aysdesk';
  const versionInfo = `v${serverStatus?.latestVersion || __APP_VERSION__}`;
  const serverExeUrl = `${githubUrl}/releases/latest/download/aysdesk-server.exe`;
  const dockerCmd = `git clone ${githubUrl}.git && cd aysdesk/deploy && docker compose up -d`;
  const winServerCmd = `aysdesk-server.exe  # İstemci Portu: 8787 | Yönetim Paneli: 8788`;

  const interactiveSetup = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-48)' }}>
      <div>
        <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
          <Eyebrow>Hızlı kurulum</Eyebrow>
          <h2 className="ds-marketing-h2">Üç adımda kendi sunucunuzu başlatın</h2>
        </div>

        <ol
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-32)',
          }}
        >
          <li style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
            <div className="ds-prose">
              <h3 className="ds-h3">1. Sunucu paketini çalıştırın</h3>
              <p className="ds-muted" style={{ marginTop: '8px' }}>
                Linux sunucuda Docker Compose ile veya Windows sunucuda doğrudan tek yürütülebilir
                dosya üzerinden servisi başlatın.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CodeBlock code={dockerCmd} language="Docker Compose (Linux)" />
              <CodeBlock code={winServerCmd} language="Windows Server (.exe)" />
            </div>
          </li>

          <li className="ds-prose">
            <h3 className="ds-h3">2. Yönetim panelinden güvenliği yapılandırın</h3>
            <p className="ds-muted" style={{ marginTop: '8px' }}>
              Tarayıcıdan <code className="ds-inline-code">:8788</code> portuna girip ilk açılış
              kurulum sihirbazıyla yönetici parolası oluşturun ve IP izin kurallarını belirleyin.
            </p>
          </li>

          <li className="ds-prose">
            <h3 className="ds-h3">3. Özel Marka ile istemcinizi dağıtın</h3>
            <p className="ds-muted" style={{ marginTop: '8px' }}>
              Kendi sunucu adresinizi ve ortak anahtarınızı Özel Marka Oluşturucu&apos;ya girerek
              ekip ve müşterilerinize tek dosya istemci üretin.
            </p>
          </li>
        </ol>
      </div>

      <div>
        <div className="ds-prose" style={{ marginBottom: 'var(--space-16)' }}>
          <h3 className="ds-h3">Servis portları</h3>
        </div>
        <DataTable
          caption="AysDesk Server varsayılan portları"
          rows={PORT_ROWS}
          columns={[
            {
              key: 'port',
              header: 'Port',
              render: (r) => <code className="ds-inline-code">{r.port}</code>,
            },
            { key: 'service', header: 'Bileşen' },
            { key: 'description', header: 'Açıklama' },
          ]}
        />
      </div>
    </div>
  );

  return (
    <ProductDetailTemplate
      slug="server"
      productName="AysDesk Server"
      eyebrow="AysDesk Server · Kendi Sunucunuzda Kurulum"
      title="Uzak masaüstü altyapısı, kendi sunucunuzda"
      description="AysDesk Server bileşenini şirket içi ağınıza veya kendi bulut sunucunuza kurarak tüm oturum sinyallerini ve cihaz kayıtlarını tamamen kendi kontrolünüzde tutun."
      checklist={[
        'Docker Compose (Linux) veya tek EXE (Windows Server)',
        '8788 portunda dahili yönetim ve denetim paneli',
        'CIDR IP izin listesi ve yerel ağ (LAN-Only) modu',
      ]}
      primaryAction={{
        label: 'Sunucu Paketini İndir',
        href: serverExeUrl,
        downloadFilename: 'aysdesk-server.exe',
      }}
      secondaryButton={{
        label: 'Özel Marka Oluşturucu',
        onClick: onGoCustomBuilder,
      }}
      secondaryLink={{
        label: 'Kurulum Kılavuzu (PDF)',
        href: '/docs/aysdesk-sunucu-kurulum.pdf',
      }}
      metaLine="Linux Docker Compose · Windows Server (8787 / 8788)"
      heroScreenshotBarTitle="AysDesk Server — Yönetim Konsolu (:8788)"
      heroScreenshotLabel="AYSDESK SERVER – Aktif oturumlar ve IP güvenlik ayarları"
      heroScreenshotSrc="/screenshots/server-admin.png"
      heroScreenshotSrcSet="/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x"
      mobileHeroScreenshotSrc="/screenshots/server-admin-mobile.png"
      mobileHeroScreenshotSrcSet="/screenshots/server-admin-mobile.png 1x, /screenshots/server-admin-mobile@2x.png 2x"
      heroScreenshotAlt="AysDesk Server yönetim paneli aktif oturumlar ve IP güvenlik ekranı"
      deviceComposition={{
        laptopSrc: '/screenshots/server-admin.png',
        laptopSrcSet: '/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x',
        laptopAlt: 'AysDesk Server 8788 yönetim paneli',
        phoneSrc: '/screenshots/connect-phone-portrait.png',
        phoneSrcSet: '/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x',
        phoneAlt: 'Kendi sunucunuzdan Web bağlantı sayfası',
        monitorSrc: '/screenshots/pro-console.png',
        monitorSrcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
        monitorAlt: 'Sunucuya gömülü AysDesk Pro yönetim konsolu',
      }}
      benefitStrip={[
        { icon: Server, title: 'Docker veya tek EXE', desc: 'Linux Compose veya Windows Server üzerinde bağımsız çalışır.' },
        { icon: Cpu, title: '8787 & 8788 portları', desc: 'Sinyal servisi ve şifre korumalı yönetim paneli tek pakette.' },
        { icon: Network, title: 'CIDR IP & LAN modu', desc: 'Yalnızca onaylı ağ aralıklarına erişim izni verebilirsiniz.' },
        { icon: ShieldCheck, title: 'Dahili Pro API & konsol', desc: 'Pro web konsolu ve cihaz kayıtları kendi diskinizde tutulur.' },
      ]}
      overlayChipText="Port 8787 / 8788 aktif · Kendi sunucunuz"
      onNavigate={onNavigate}
      interactiveSection={interactiveSetup}
      features={[
        {
          eyebrow: 'İzole altyapı',
          title: 'Dış buluta bağımlı olmadan çalışın',
          description:
            'Kapalı şirket ağlarında veya özel veri merkezlerinde kendi sinyal sunucunuzu çalıştırın. Özel Marka istemcileriniz yalnızca tanımladığınız sunucu adresi ve ortak anahtarla konuşur.',
          bullets: [
            'Sunucu ortak anahtarı doğrulaması ile yetkisiz erişim engeli',
            'Docker konteynerinde kalıcı veri hacmi (/app/data)',
            'İsteğe bağlı özel TURN/STUN sunucusu tanımı',
          ],
          screenshotBarTitle: 'AysDesk Server — Güvenlik ve IP Kuralları',
          screenshotLabel: 'SUNUCU YÖNETİMİ – IP beyaz listesi ve LAN modu',
          screenshotSrc: '/screenshots/server-admin.png',
          screenshotSrcSet: '/screenshots/server-admin.png 1x, /screenshots/server-admin@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/server-admin-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/server-admin-mobile.png 1x, /screenshots/server-admin-mobile@2x.png 2x',
          screenshotAlt: 'Sunucu yönetim paneli güvenlik ve aktif eşleşme görünümü',
          caption: 'Yönetim konsolu :8788 portu üzerinden eşzamanlı bağlantıları ve güvenlik ayarlarını yönetir.',
        },
        {
          eyebrow: 'Kurumsal konsol dahil',
          title: 'Pro yönetim ve ERP API’si sunucuyla birlikte gelir',
          description:
            'Kendi kurduğunuz AysDesk Server, AysDesk Professional web konsolu ve REST API uç noktalarını dahili olarak sunar. Müşteri klasörlerini ve bağlantı loglarını kendi diskinizde tutarsınız.',
          bullets: [
            'Dahili /pro/connect konsolu ve SSE canlı durum yayını',
            'AES-256-GCM ile şifrelenmiş cihaz parola saklama',
            'ERP webhook entegrasyonu için dahili URL doğrulama koruması',
          ],
          screenshotBarTitle: 'Kendi Sunucunuzda AysDesk Pro',
          screenshotLabel: 'PRO KONSOLU – Kendi sunucunuzda barındırılan cihaz ağacı',
          screenshotSrc: '/screenshots/pro-console.png',
          screenshotSrcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/pro-console-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/pro-console-mobile.png 1x, /screenshots/pro-console-mobile@2x.png 2x',
          screenshotAlt: 'Kendi sunucusunda çalışan AysDesk Pro konsolu',
          caption: 'AysDesk Server hem bireysel bağlantıları hem kurumsal Pro konsolunu tek kurulumda barındırır.',
        },
        {
          eyebrow: 'Anında istemci üretimi',
          title: 'Sunucunuzdan doğrudan özel markalı EXE üretin',
          description:
            'AysDesk Server üzerindeki özel istemci üretici sayesinde kurulum yaptığınız sunucunun adresi ve güvenlik kuralları doğrudan Windows EXE dosyasının içine gömülür.',
          bullets: [
            'Her kullanıcıya elle sunucu adresi girdirme zorunluluğu yok',
            'Sunucu ayarlarını kilitleme seçeneği ile güvenli dağıtım',
            'Sürüm güncellemelerinde otomatik bildirim ve yenileme',
          ],
          screenshotBarTitle: 'Özel İstemci Entegrasyonu',
          screenshotLabel: 'WEB BAĞLANTISI – Kendi sunucunuz üzerinden doğrudan oturum',
          screenshotSrc: '/screenshots/connect-screen.png',
          screenshotSrcSet: '/screenshots/connect-screen.png 1x, /screenshots/connect-screen@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/connect-screen-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/connect-screen-mobile.png 1x, /screenshots/connect-screen-mobile@2x.png 2x',
          screenshotAlt: 'Sunucunun sunduğu web bağlantı ekranı',
          caption: 'Kullanıcılar kendi sunucunuzdaki /connect adresinden tarayıcı üzerinden de bağlanabilir.',
        },
      ]}
      useCases={[
        {
          icon: Building,
          title: 'Veri mahremiyeti gerektiren kurumlar',
          description: 'Finans, sağlık ve kamu kurumlarında tüm bağlantı meta verisini kendi sunucunuzda saklayın.',
        },
        {
          icon: Lock,
          title: 'İç ağ (intranet) destek ekipleri',
          description: 'LAN-Only ve IP beyaz listesi modlarıyla yalnızca tanımlı alt ağlardan erişime izin verin.',
        },
        {
          icon: Server,
          title: 'Yazılım ve ERP sağlayıcıları',
          description: 'Özel Marka istemcilerinizi kendi alan adınız altındaki AysDesk Server’a yönlendirin.',
        },
      ]}
      specs={[
        { id: 'linux', label: 'Linux kurulum', value: 'Docker Compose (deploy/docker-compose.yml)' },
        { id: 'win', label: 'Windows kurulum', value: `aysdesk-server.exe (${versionInfo}, ek bağımlılık gerektirmez)` },
        { id: 'ports', label: 'Varsayılan portlar', value: '8787 (İstemci/API/WebSocket), 8788 (Yönetim Paneli)' },
        { id: 'security', label: 'Ağ güvenliği', value: 'CIDR IP beyaz listesi, LAN-Only modu, scrypt yönetici girişi' },
        { id: 'docs', label: 'Dokümantasyon', value: 'İndirilebilir Kurulum Kılavuzu (PDF) ve Docker Compose' },
      ]}
      faqs={[
        {
          question: 'Sunucu kurulumu için ekstra veritabanı gerekir mi?',
          answer:
            'Hayır. AysDesk Server yapılandırma ve organizasyon verilerini kendi veri dizininde (data/) saklar; harici bir veritabanı kurulumu olmadan tek konteyner veya tek EXE ile çalışır.',
        },
        {
          question: 'İlk kurulumda yönetici şifresi nasıl belirlenir?',
          answer:
            'Sunucu ilk kez açıldığında :8788 yönetim panelinde ilk kurulum sihirbazı açılır veya AYSDESK_ADMIN_PASSWORD ortam değişkeniyle otomatik ayarlanır.',
        },
        {
          question: 'Müşteri cihazları sunucuma bağlanırken nasıl doğrulanır?',
          answer:
            'Özel Marka Oluşturucu üzerinden sunucu adresini ve sunucu ortak anahtarını EXE içine gömebilir, ayrıca IP beyaz listesi tanımlayabilirsiniz.',
        },
        {
          question: 'HTTPS / WSS nasıl etkinleştirilir?',
          answer:
            'Üretim ortamında 8787 portu önüne Nginx veya Caddy gibi bir ters vekil (reverse proxy) koyarak WebSocket ve HTTPS TLS sonlandırması yapmanız önerilir.',
        },
      ]}
      ctaTitle="AysDesk Server’ı kendi altyapınıza kurun"
      ctaDescription="Kurulum kılavuzunu indirin veya sunucu ikilisini doğrudan alıp dakikalar içinde çalıştırın."
    />
  );
};
