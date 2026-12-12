import React from 'react';
import { Headphones, KeyRound, Laptop, Lock, Monitor, Shield, Zap } from 'lucide-react';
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
      slug="aysdesk"
      productName="AysDesk"
      eyebrow="AysDesk Masaüstü"
      title="Kurulumsuz uzak masaüstü bağlantısı"
      description="Tek yürütülebilir dosya ile saniyeler içinde uzak Windows bilgisayarlara bağlanın veya kendi ekranınızı paylaşın. Oturumlar açık kullanıcı onayı ya da gözetimsiz erişim parolasıyla korunur."
      checklist={[
        'Windows 10/11 (64-bit)',
        'Kurulum gerektirmez',
        'Otomatik güncelleme',
      ]}
      primaryAction={{
        label: 'İndir',
        href: '/api/download/standard',
        downloadFilename: 'AysDesk.exe',
        unavailable: hasTemplateExe === false,
      }}
      secondaryButton={{
        label: "Web'den Bağlan",
        onClick: () => onNavigate('/connect'),
      }}
      metaLine="Windows 10/11 (64-bit) · Kurulum gerektirmez"
      heroScreenshotBarTitle="AysDesk Masaüstü — Ana Ekran"
      heroScreenshotLabel="AYSDESK MASAÜSTÜ – 9 haneli oturum adresi ve bağlantı ekranı"
      heroScreenshotSrc="/screenshots/desktop-home.png"
      heroScreenshotSrcSet="/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x"
      mobileHeroScreenshotSrc="/screenshots/desktop-home-mobile.png"
      mobileHeroScreenshotSrcSet="/screenshots/desktop-home-mobile.png 1x, /screenshots/desktop-home-mobile@2x.png 2x"
      heroScreenshotAlt="AysDesk masaüstü istemcisinde 9 haneli oturum adresi ve bağlantı alanı"
      deviceComposition={{
        laptopSrc: '/screenshots/desktop-home.png',
        laptopSrcSet: '/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x',
        laptopAlt: 'AysDesk masaüstü istemcisi ana ekranı',
        phoneSrc: '/screenshots/connect-phone-portrait.png',
        phoneSrcSet: '/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x',
        phoneAlt: 'Tarayıcı üzerinden 9 haneli kodla bağlanma',
        monitorSrc: '/screenshots/desktop-tabs.png',
        monitorSrcSet: '/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x',
        monitorAlt: 'Çoklu oturum sekmeleri ve yan yana pencereler',
      }}
      benefitStrip={[
        { icon: Zap, title: 'Kurulum gerektirmez', desc: 'Tek AysDesk.exe dosyası ile Windows 10/11 üzerinde anında başlar.' },
        { icon: KeyRound, title: '9 haneli sabit kod', desc: 'Kapatıp açıldığında veya güncellendiğinde bağlantı kodunuz korunur.' },
        { icon: Monitor, title: 'Çoklu sekme çalışma', desc: 'Birden fazla uzak oturumu sekme veya ayrı pencere olarak yönetin.' },
        { icon: Lock, title: 'WebRTC (DTLS) şifreli', desc: 'Açık kullanıcı onayı veya gözetimsiz parola korumasıyla çalışır.' },
      ]}
      overlayChipText="Oturum şifreli · Pano ve dosya aktarımı hazır"
      onNavigate={onNavigate}
      features={[
        {
          eyebrow: 'Çoklu sekme çalışma alanı',
          title: 'Birden fazla bilgisayarı yan yana yönetin',
          description:
            'Aynı pencere içinde birden fazla uzak bilgisayara sekme olarak bağlanın. İhtiyaç duyduğunuz sekmeyi sürükleyip ayrı pencerede bağlantıyı kesmeden izleyin.',
          bullets: [
            'Tek pencerede sınırsız uzak oturum sekmesi',
            'Sürükle-bırak ile ayrı monitör penceresine ayırma',
            'Son bağlanılan cihazlar ve klasörlü favori listesi',
          ],
          screenshotBarTitle: 'AysDesk Masaüstü — Çoklu Sekme',
          screenshotLabel: 'AYSDESK SEKMELER – Ayrılmış yan yana uzak masaüstü pencereleri',
          screenshotSrc: '/screenshots/desktop-tabs.png',
          screenshotSrcSet: '/screenshots/desktop-tabs.png 1x, /screenshots/desktop-tabs@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/desktop-tabs-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/desktop-tabs-mobile.png 1x, /screenshots/desktop-tabs-mobile@2x.png 2x',
          screenshotAlt: 'AysDesk istemcisinde birden fazla aktif uzak oturum sekmesi görünümü',
          caption: 'Üst sekme çubuğu üzerinden birden fazla uzak bilgisayara anlık geçiş yapılır.',
        },
        {
          eyebrow: 'Erişim kontrolü',
          title: 'Her bağlantı isteğini siz onaylayın',
          description:
            'Gelen bağlantı isteklerinde kabul etme, reddetme veya cihazı kalıcı engelleme seçenekleri sunulur. İsteğe bağlı gözetimsiz parola ile yalnızca yetkili kişiler onay beklemeden bağlanabilir.',
          bullets: [
            'Kabul Et, Engelle ve Reddet seçenekli canlı istek ekranı',
            'Bağlantı öncesi sohbet ve 2 dakikalık zaman aşımı koruması',
            'Dakikada en fazla 3 istek sınırı ile istenmeyen deneme engeli',
          ],
          screenshotBarTitle: 'AysDesk — Gelen Bağlantı Onayı',
          screenshotLabel: 'GÜVENLİK ONAYI – Gelen istek penceresi ve ön sohbet alanı',
          screenshotSrc: '/screenshots/security-approval.png',
          screenshotSrcSet: '/screenshots/security-approval.png 1x, /screenshots/security-approval@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/security-approval-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/security-approval-mobile.png 1x, /screenshots/security-approval-mobile@2x.png 2x',
          screenshotAlt: 'AysDesk gelen bağlantı isteği onaylama, engelleme ve ön sohbet penceresi',
          caption: 'Kullanıcı açık onay vermeden veya tanımlı parolayı sağlamadan ekran akışı başlamaz.',
        },
        {
          eyebrow: 'Tam oturum hakimiyeti',
          title: 'Kilit ekranında bile kontrolü kaybetmeyin',
          description:
            'Windows sistem servisi kurulduğunda uzak bilgisayar kilitliyken Ctrl+Alt+Del gönderebilir ve oturum açabilirsiniz. Kopyalanan metin ve dosyalar iki yönlü pano üzerinden aktarılır.',
          bullets: [
            'Üst araç çubuğundan Ctrl+Alt+Del ve çoklu monitör seçimi',
            'Sürükle-bırak ve sohbet çekmecesi ile dosya aktarımı',
            'Bağlantı geçmişi sekmesinde kim, ne zaman, nasıl bağlandı kaydı',
          ],
          screenshotBarTitle: 'AysDesk — Oturum Araç Çubuğu',
          screenshotLabel: 'OTURUM ARAÇ ÇUBUĞU – Ctrl+Alt+Del, ekran seçimi ve dosya aktarımı',
          screenshotSrc: '/screenshots/session-toolbar.png',
          screenshotSrcSet: '/screenshots/session-toolbar.png 1x, /screenshots/session-toolbar@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/session-toolbar-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/session-toolbar-mobile.png 1x, /screenshots/session-toolbar-mobile@2x.png 2x',
          screenshotAlt: 'AysDesk aktif oturum üst araç çubuğu ve sohbet dosya aktarım çekmecesi',
          caption: 'Oturum kontrol çubuğu monitör geçişi, özel tuşlar ve dosya aktarımını bir arada sunar.',
        },
      ]}
      useCases={[
        {
          icon: Headphones,
          title: 'Anlık son kullanıcı desteği',
          description: 'Müşterinize dosya kurdurmadan 9 haneli kodu alıp aynı dakika içinde sorunu çözün.',
        },
        {
          icon: Laptop,
          title: 'Uzaktan çalışan erişimi',
          description: 'Gözetimsiz erişim parolası belirleyerek ofisteki bilgisayarınıza evden veya seyahatten bağlanın.',
        },
        {
          icon: Shield,
          title: 'Yönetilen ofis makineleri',
          description: 'Windows sistem servisi sayesinde yeniden başlatma ve kilit ekranı sonrasında bağlantıya devam edin.',
        },
      ]}
      specs={[
        { id: 'os', label: 'İşletim sistemi', value: 'Windows 10 / Windows 11 (64-bit)' },
        { id: 'pkg', label: 'Dağıtım biçimi ve sürüm', value: `AysDesk.exe (${versionInfo}) — kurulumsuz tek dosya` },
        { id: 'crypto', label: 'Oturum şifrelemesi', value: 'WebRTC (DTLS) ile şifreli medya ve veri kanalı' },
        { id: 'tabs', label: 'Çoklu oturum', value: 'Sekmeli çalışma + ayrılabilir bağımsız pencere' },
        { id: 'update', label: 'Güncelleme', value: 'Arka planda otomatik sürüm yenileme' },
      ]}
      faqs={[
        {
          question: 'AysDesk.exe bilgisayarıma kalıcı kurulum yapar mı?',
          answer:
            'Hayır. İndirdiğiniz AysDesk.exe doğrudan çalışır. Yalnızca kilit ekranında Ctrl+Alt+Del veya UAC ekranı kontrolü isterseniz ayarlardan isteğe bağlı Windows sistem servisini yükleyebilirsiniz.',
        },
        {
          question: 'Aynı anda kaç uzak bilgisayara bağlanabilirim?',
          answer:
            'Masaüstü istemcisinde her bağlantı ayrı sekmede açılır; birden fazla bilgisayarı aynı anda açık tutup ayrı pencerelere bölebilirsiniz.',
        },
        {
          question: 'Bilgisayarım kapatılıp açıldığında 9 haneli kodum değişir mi?',
          answer:
            'Hayır. Cihaz kimliği makine tanımlayıcısına bağlı olarak korunur; program kapatılıp açılsa veya güncellense de 9 haneli kodunuz sabit kalır.',
        },
        {
          question: 'Kime ne zaman bağlanıldığını nereden görebilirim?',
          answer:
            'Uygulama ana ekranındaki Geçmiş sekmesinden gelen ve giden oturumları tarih, süre ve onay/şifre bilgisiyle inceleyebilirsiniz.',
        },
      ]}
      ctaTitle="AysDesk ile uzaktan bağlantıyı hemen başlatın"
      ctaDescription="Tek dosyayı indirin veya tarayıcıdan Web'den Bağlan ekranıyla anında bağlanın."
    />
  );
};
