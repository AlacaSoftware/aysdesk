import React, { useEffect, useState } from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { Badge, ButtonLink, Eyebrow } from './ui';

interface EnrollInfo {
  valid: boolean;
  code?: string;
  customerName?: string;
  machineAlias?: string | null;
  installType?: 'exe' | 'service';
  expiresAt?: string;
  latestVersion?: string;
  hasTemplateExe?: boolean;
  directDownloadUrl?: string;
  message?: string;
}

interface Props {
  code: string;
}

export const EnrollDownloadPage: React.FC<Props> = ({ code }) => {
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState<EnrollInfo | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    fetch(`/api/enroll-info/${encodeURIComponent(code)}`)
      .then(async (r) => {
        const data = (await r.json()) as EnrollInfo;
        setInfo(data);
      })
      .catch(() => {
        setInfo({ valid: false, message: 'Bağlantı bilgisi yüklenemedi.' });
      })
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <div className="ds-root" style={{ justifyContent: 'center', padding: 'var(--space-24) var(--container-pad)' }}>
      <div className="ds-card" style={{ width: '100%', maxWidth: '520px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src="/alaca-logo.svg" alt="AYS Yazılım logosu" width={28} height={28} />
          <div>
            <div className="ds-brand-title">AysDesk</div>
            <div className="ds-brand-sub">AYS Yazılım Kurumsal Destek</div>
          </div>
        </div>

        <hr className="ds-divider" style={{ margin: 'var(--space-12) 0' }} />

        {loading ? (
          <p className="ds-muted" style={{ padding: 'var(--space-24) 0' }}>
            Kurulum bilgileri doğrulanıyor...
          </p>
        ) : !info?.valid ? (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              style={{ color: 'var(--danger)', flexShrink: 0, marginTop: '2px' }}
              aria-hidden="true"
            />
            <div>
              <h1 className="ds-h3" style={{ color: 'var(--danger)' }}>
                Bağlantı geçersiz veya süresi dolmuş
              </h1>
              <p className="ds-muted" style={{ marginTop: '6px' }}>
                {info?.message || 'Lütfen destek ekibimizden yeni bir indirme bağlantısı talep edin.'}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div>
              <Eyebrow>Özel kurulum paketi</Eyebrow>
              <h1 className="ds-h2">{info.customerName}</h1>
              {info.machineAlias && (
                <div style={{ marginTop: 'var(--space-8)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="ds-muted">Tanımlı cihaz adı:</span>
                  <Badge>{info.machineAlias}</Badge>
                </div>
              )}
            </div>

            <div style={{ marginTop: 'var(--space-12)' }}>
              {info.hasTemplateExe === false ? (
                <Badge>Sürüm hazırlanıyor</Badge>
              ) : (
                <ButtonLink
                  href={info.directDownloadUrl || `/api/download/enrolled/${code}`}
                  onClick={() => setDownloaded(true)}
                  variant="primary"
                  mobileFullWidth
                >
                  İndir
                </ButtonLink>
              )}
              <p className="ds-muted" style={{ marginTop: 'var(--space-8)' }}>
                {info.latestVersion ? `Sürüm: v${info.latestVersion} · ` : ''}
                {info.installType === 'service' ? 'Windows Servisi Kurulum Paketi (.exe)' : 'Kurulumsuz tek dosya (.exe)'}
              </p>
            </div>

            {downloaded && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--success)' }}>
                <Check size={18} strokeWidth={2} aria-hidden="true" />
                <span>İndirme başladı. İnen dosyayı çalıştırmanız yeterlidir; cihaz otomatik eşleşir.</span>
              </div>
            )}

            <hr className="ds-divider" style={{ margin: 'var(--space-12) 0' }} />

            <ol
              style={{
                margin: 0,
                paddingLeft: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '14px',
                color: 'var(--text-muted)',
              }}
            >
              <li>İndir butonuna tıklayıp uygulamayı kaydedin.</li>
              <li>Dosyaya çift tıklayın; cihazınız destek listesine otomatik eklenir.</li>
            </ol>

            <div style={{ fontSize: '14px', color: 'var(--text-muted)', paddingTop: 'var(--space-8)' }}>
              Powered by AysDesk · AYS Yazılım
            </div>
          </>
        )}
      </div>
    </div>
  );
};
