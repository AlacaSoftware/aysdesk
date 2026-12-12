import React from 'react';
import { ProductDetailTemplate } from './ProductDetailTemplate';

interface ProPromoPageProps {
  latestVersion?: string;
  hasTemplateExe?: boolean;
  onNavigate: (path: string) => void;
}

export const ProPromoPage: React.FC<ProPromoPageProps> = ({
  latestVersion,
  hasTemplateExe,
  onNavigate,
}) => {
  const versionInfo = `v${latestVersion || __APP_VERSION__}`;

  return (
    <ProductDetailTemplate
      eyebrow="AysDesk Professional"
      title="Destek ekipleri için merkezi cihaz yönetimi"
      description="Teknik destek ve BT ekiplerinizin tüm müşteri bilgisayarlarını klasörler halinde düzenlemesini ve tek ekrandan yönetmesini sağlar. Ekip içi yetkiler kullanıcı rolüne göre ayrılır."
      checklist={[
        'Klasörlü müşteri ve cihaz ağacı',
        'Rol bazlı erişim ve parola yetkisi',
        'ERP ve webhook entegrasyonu',
      ]}
      primaryDownloadHref="/api/download/pro"
      primaryDownloadFilename="AysDeskPro.exe"
      downloadUnavailable={hasTemplateExe === false}
      secondaryButton={{
        label: 'Destek Web Konsolu',
        onClick: () => onNavigate('/pro/connect'),
      }}
      metaLine={`Dosya: AysDeskPro.exe · Sürüm: ${versionInfo}`}
      heroScreenshotLabel="AYSDESK PROFESSIONAL – Müşteri klasörleri ve cihaz bağlantı paneli"
      heroScreenshotSrc="/screenshots/pro-console.png"
      heroScreenshotAlt="AysDesk Professional müşteri klasörleri ve cihaz listesi görünümü"
      features={[
        {
          title: 'Merkezi müşteri ve cihaz organizasyonu',
          description:
            'Müşteri alt klasörleri oluşturarak şube, kasa ve sunucu makinelerini düzenli tutabilirsiniz. Cihazların çevrimiçi durumu WebSocket üzerinden anlık olarak güncellenir.',
          screenshotLabel: 'CİHAZ AĞACI – Klasör hiyerarşisi ve canlı çevrimiçi durumu',
          screenshotSrc: '/screenshots/pro-tree.png',
          screenshotAlt: 'Müşteri ve şube alt klasör hiyerarşisi ile çevrimiçi cihaz durumu',
        },
        {
          title: 'Rol bazlı erişim ve şifre güvenliği',
          description:
            'Sunucuda saklanan cihaz ve tek kullanımlık link şifreleri AES-256-GCM ile şifrelenir ve yalnızca yönetici yetkisiyle görüntülenebilir. Canlı oturum trafiği ise WebRTC (DTLS) ile korunur.',
          screenshotLabel: 'YETKİ YÖNETİMİ – Ekip hesapları ve rol bazlı parola kontrolü',
          screenshotSrc: '/screenshots/pro-rbac.png',
          screenshotAlt: 'AysDesk Professional ekip hesapları ve rol yönetimi ekranı',
        },
        {
          title: 'Tek kullanımlık kurulum linki ve ERP uyumu',
          description:
            'Müşteriye özel indirme linki üreterek uygulamanın ilk açılışta ilgili müşteri klasörüne otomatik tanımlanmasını sağlayabilirsiniz. Webhook entegrasyonu ile harici ERP sistemlerinize bildirim gönderebilirsiniz.',
          screenshotLabel: 'API VE WEBHOOK – ERP entegrasyon ayarları ve bağlantı testi',
          screenshotSrc: '/screenshots/pro-webhook.png',
          screenshotAlt: 'AysDesk Professional API anahtarı ve webhook ayarları ekranı',
        },
      ]}
    />
  );
};
