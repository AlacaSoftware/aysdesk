import React from 'react';
import {
  Button,
  ButtonLink,
  CodeBlock,
  DataTable,
  Eyebrow,
  InlineLink,
} from './ui';

interface Props {
  serverStatus: {
    publicKey: string;
    githubRepoUrl: string;
    hasTemplateExe: boolean;
    latestVersion?: string;
  } | null;
  onGoCustomBuilder: () => void;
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

export const DownloadSelfHostTab: React.FC<Props> = ({ serverStatus, onGoCustomBuilder }) => {
  const githubUrl = serverStatus?.githubRepoUrl || 'https://github.com/mertpolat24/aysdesk';
  const dockerCmd = `git clone ${githubUrl}.git && cd aysdesk/deploy && docker compose up -d`;
  const winServerCmd = `aysdesk-server.exe  # İstemci Portu: 8787 | Yönetim Paneli: 8788`;

  return (
    <div>
      {/* Üst Başlık */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose">
            <Eyebrow>Kendi Sunucunuzda Kurulum</Eyebrow>
            <h1 className="ds-h1">Kendi Sunucunuzda Kurulum</h1>
            <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
              AysDesk Server bileşenini şirket içi ağınıza veya kendi sunucunuza kurarak tüm
              sinyal ve aktarım trafiğini kendi altyapınızda yönetebilirsiniz.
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
              <ButtonLink
                href="/docs/aysdesk-sunucu-kurulum.pdf"
                download="AysDesk-Sunucu-Kurulum-Kilavuzu.pdf"
                variant="secondary"
                mobileFullWidth
              >
                Kurulum kılavuzu (PDF)
              </ButtonLink>
              <Button variant="secondary" mobileFullWidth onClick={onGoCustomBuilder}>
                Özel Marka Oluşturucu
              </Button>
              <InlineLink href={`${githubUrl}/releases`} target="_blank" rel="noopener noreferrer">
                Sunucu sürümleri
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* Hızlı Kurulum (Kartsız 3 Adımlı Numaralı Liste) */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
            <h2 className="ds-h2">Hızlı kurulum</h2>
          </div>

          <ol
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-48)',
            }}
          >
            <li style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
              <div className="ds-prose">
                <h3 className="ds-h3">1. Sunucu paketini başlatın</h3>
                <p className="ds-muted" style={{ marginTop: 'var(--space-8)' }}>
                  Linux sunucuda Docker Compose ile veya Windows sunucuda doğrudan çalıştırılabilir
                  paket üzerinden servisi ayağa kaldırın.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CodeBlock code={dockerCmd} language="Docker Compose (Linux)" />
                <CodeBlock code={winServerCmd} language="Windows Server (.exe)" />
              </div>
            </li>

            <li className="ds-prose">
              <h3 className="ds-h3">2. Yönetim panelinden güvenliği ayarlayın</h3>
              <p className="ds-muted" style={{ marginTop: 'var(--space-8)' }}>
                Tarayıcıdan <code className="ds-inline-code">:8788</code> portuna girip ilk açılışta
                üretilen yönetici parolasıyla IP beyaz listesini veya yalnızca yerel ağ modunu tanımlayın.
              </p>
            </li>

            <li className="ds-prose">
              <h3 className="ds-h3">3. Özel Marka ile istemci dağıtın</h3>
              <p className="ds-muted" style={{ marginTop: 'var(--space-8)' }}>
                Sunucu adresinizi ve şirket logonuzu Özel Marka Oluşturucu ekranına girerek tek
                dosya istemcinizi üretin.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Port ve Teknik Özet */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
            <h2 className="ds-h2">Servis portları</h2>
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
      </section>
    </div>
  );
};
