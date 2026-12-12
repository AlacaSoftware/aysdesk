import React from 'react';
import { ProductDetailTemplate } from './ProductDetailTemplate';

interface AysDeskProductPageProps {
  latestVersion?: string;
  hasTemplateExe?: boolean;
  onNavigate: (path: string) => void;
}

export const AysDeskProductPage: React.FC<AysDeskProductPageProps> = ({
  latestVersion,
  hasTemplateExe,
  onNavigate,
}) => {
  const versionInfo = `v${latestVersion || __APP_VERSION__}`;

  return (
    <ProductDetailTemplate
      eyebrow="AysDesk"
      title="Kurulumsuz uzak masaüstü erişimi"
      description="Tek yürütülebilir dosya ile saniyeler içinde uzak Windows bilgisayarlara bağlanın veya kendi ekranınızı paylaşın. Bağlantılar açık onay ya da gözetimsiz erişim parolasıyla korunur."
      checklist={[
        'Windows 10/11 (64-bit)',
        'Kurulum gerektirmez',
        'Otomatik güncelleme',
      ]}
      primaryDownloadHref="/api/download/standard"
      primaryDownloadFilename="AysDesk.exe"
      downloadUnavailable={hasTemplateExe === false}
      secondaryLink={{
        label: "Web'den Bağlan",
        href: '/connect',
        onClick: () => onNavigate('/connect'),
      }}
      metaLine={`Dosya: AysDesk.exe · Sürüm: ${versionInfo}`}
      heroScreenshotLabel="AYSDESK MASAÜSTÜ – 9 haneli oturum adresi ve bağlantı ekranı"
      heroScreenshotSrc="/screenshots/desktop-home.png"
      heroScreenshotAlt="AysDesk masaüstü istemcisinde 9 haneli oturum adresi ve bağlantı alanı"
      features={[
        {
          title: 'Çoklu sekme ve yan yana pencere',
          description:
            'Aynı pencere içinde birden fazla uzak bilgisayara sekme olarak bağlanabilirsiniz. Herhangi bir sekmeyi dışarı sürükleyip ayrı pencerede bağlantıyı kesmeden çalışabilirsiniz.',
          screenshotLabel: 'AYSDESK SEKMELER – Ayrılmış yan yana uzak masaüstü pencereleri',
          screenshotSrc: '/screenshots/desktop-tabs.png',
          screenshotAlt: 'AysDesk istemcisinde birden fazla aktif uzak oturum sekmesi görünümü',
        },
        {
          title: 'Onay ve gözetimsiz erişim',
          description:
            'Gelen bağlantılarda isteği onaylama, reddetme veya cihazı engelleme seçenekleri sunulur. Ayarlardan gözetimsiz parola belirleyerek onay beklemeden de oturum açabilirsiniz.',
          screenshotLabel: 'GÜVENLİK ONAYI – Gelen istek penceresi ve ön sohbet alanı',
          screenshotSrc: '/screenshots/security-approval.png',
          screenshotAlt: 'AysDesk gelen bağlantı isteği onaylama, engelleme ve ön sohbet penceresi',
        },
        {
          title: 'Kilit ekranı ve pano aktarımı',
          description:
            'Windows sistem servisi kurulduğunda uzak bilgisayar kilitliyken bile Ctrl+Alt+Del gönderebilir ve oturum açabilirsiniz. Metin ve kopyalanan dosyalar iki yönlü pano üzerinden aktarılır.',
          screenshotLabel: 'OTURUM ARAÇ ÇUBUĞU – Ctrl+Alt+Del, ekran seçimi ve dosya aktarımı',
          screenshotSrc: '/screenshots/session-toolbar.png',
          screenshotAlt: 'AysDesk aktif oturum üst araç çubuğu ve sohbet dosya aktarım çekmecesi',
        },
      ]}
    />
  );
};
