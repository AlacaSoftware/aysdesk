import React from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  DataTable,
  Eyebrow,
  InlineLink,
} from './ui';

interface DownloadsStorePageProps {
  latestVersion?: string;
  githubRepoUrl?: string;
  hasTemplateExe?: boolean;
  onNavigate: (path: string) => void;
}

export const DownloadsStorePage: React.FC<DownloadsStorePageProps> = ({
  latestVersion,
  githubRepoUrl,
  hasTemplateExe,
  onNavigate,
}) => {
  const versionText = `v${latestVersion || __APP_VERSION__}`;
  const repoUrl = githubRepoUrl || 'https://github.com/mertpolat24/aysdesk';
  const serverExeUrl = `${repoUrl}/releases/latest/download/aysdesk-server.exe`;
  const templateMissing = hasTemplateExe === false;

  const go = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(path);
  };

  const rows = [
    {
      id: 'aysdesk',
      name: 'AysDesk',
      description: 'Kurulum gerektirmeyen tek dosya ile uzak bilgisayarlara bağlanın.',
      platform: 'Windows 10/11 (64-bit)',
      version: versionText,
      action: templateMissing ? (
        <Badge>Sürüm hazırlanıyor</Badge>
      ) : (
        <ButtonLink
          href="/api/download/standard"
          download="AysDesk.exe"
          variant="primary"
          mobileFullWidth
        >
          İndir
        </ButtonLink>
      ),
    },
    {
      id: 'pro',
      name: 'AysDesk Professional',
      description: 'Destek ekipleri için klasörlü cihaz yönetimi ve rol yetkileri içerir.',
      platform: 'Windows 10/11 (64-bit)',
      version: versionText,
      action: templateMissing ? (
        <Badge>Sürüm hazırlanıyor</Badge>
      ) : (
        <ButtonLink
          href="/api/download/pro"
          download="AysDeskPro.exe"
          variant="secondary"
          mobileFullWidth
        >
          İndir
        </ButtonLink>
      ),
    },
    {
      id: 'custom',
      name: 'Özel Marka',
      description: 'Logo ve sunucu adresi gömülü kurumsal EXE paketini oluşturup indirin.',
      platform: 'Windows 10/11 (Web Oluşturucu)',
      version: versionText,
      action: (
        <Button variant="secondary" mobileFullWidth onClick={() => onNavigate('/custom')}>
          İndir
        </Button>
      ),
    },
    {
      id: 'server',
      name: 'AysDesk Server',
      description: 'Sinyal ve aktarım servisini kendi sunucunuza veya kapalı ağınıza kurun.',
      platform: 'Windows Server · Linux Docker',
      version: versionText,
      action: (
        <ButtonLink
          href={serverExeUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="secondary"
          mobileFullWidth
        >
          İndir
        </ButtonLink>
      ),
    },
  ];

  return (
    <div>
      <section className="ds-section">
        <div className="ds-container">
          <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
            <Eyebrow>Dağıtım paketleri</Eyebrow>
            <h1 className="ds-h1">İndirmeler</h1>
            <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
              Kullanım senaryonuza uygun AysDesk istemcisini veya sunucu paketini seçip doğrudan indirin.
            </p>
          </div>

          <DataTable
            caption="İndirilebilir AysDesk paketleri"
            rows={rows}
            columns={[
              {
                key: 'name',
                header: 'Ürün',
                render: (r) => <span style={{ fontWeight: 600 }}>{r.name}</span>,
              },
              { key: 'description', header: 'Açıklama' },
              { key: 'platform', header: 'Platform' },
              { key: 'version', header: 'Sürüm', hideOnMobile: true },
              {
                key: 'action',
                header: 'İndir',
                render: (r) => r.action,
              },
            ]}
          />
        </div>
      </section>

      <section className="ds-section">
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
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
