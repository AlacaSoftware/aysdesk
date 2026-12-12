import React from 'react';
import { Building2, ClipboardCheck, FolderTree, KeyRound, ShieldCheck, Users } from 'lucide-react';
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
      slug="pro"
      productName="AysDesk Professional"
      eyebrow="AysDesk Professional"
      title="Destek ekipleri için merkezi cihaz yönetimi"
      description="Teknik destek ve BT ekiplerinizin tüm müşteri bilgisayarlarını klasörler halinde düzenlemesini ve tek ekrandan yönetmesini sağlar. Şifre görüntüleme ve bağlantı logları kullanıcı rolüne göre ayrılır."
      checklist={[
        'Klasörlü müşteri ve cihaz ağacı',
        'Admin yetkili şifre erişimi ve bağlantı logları',
        'Tek kullanımlık kurulum linki ve ERP uyumu',
      ]}
      primaryAction={{
        label: 'İndir',
        href: '/api/download/pro',
        downloadFilename: 'AysDeskPro.exe',
        unavailable: hasTemplateExe === false,
      }}
      secondaryButton={{
        label: 'Destek Web Konsolu',
        onClick: () => onNavigate('/pro/connect'),
      }}
      metaLine="Windows 10/11 ve Web Konsolu · Rol bazlı yetki"
      heroScreenshotBarTitle="aysdesk.com/pro/connect"
      heroScreenshotLabel="AYSDESK PROFESSIONAL – Müşteri klasörleri ve cihaz bağlantı paneli"
      heroScreenshotSrc="/screenshots/pro-console.png"
      heroScreenshotSrcSet="/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x"
      mobileHeroScreenshotSrc="/screenshots/pro-console-mobile.png"
      mobileHeroScreenshotSrcSet="/screenshots/pro-console-mobile.png 1x, /screenshots/pro-console-mobile@2x.png 2x"
      heroScreenshotAlt="AysDesk Professional müşteri klasörleri ve cihaz listesi görünümü"
      deviceComposition={{
        laptopSrc: '/screenshots/pro-console.png',
        laptopSrcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
        laptopAlt: 'AysDesk Professional merkezi cihaz ve müşteri konsolu',
        phoneSrc: '/screenshots/connect-phone-portrait.png',
        phoneSrcSet: '/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x',
        phoneAlt: 'Mobil müşteri cihaz listesi ve çevrimiçi durumu',
        monitorSrc: '/screenshots/pro-rbac.png',
        monitorSrcSet: '/screenshots/pro-rbac.png 1x, /screenshots/pro-rbac@2x.png 2x',
        monitorAlt: 'Ekip rolleri ve bağlantı geçmişi yönetimi',
      }}
      benefitStrip={[
        { icon: FolderTree, title: 'Klasörlü cihaz ağacı', desc: 'Müşteri ve şubeleri hiyerarşik klasörlerde düzenleyin.' },
        { icon: Users, title: 'Rol bazlı ekip yetkisi', desc: 'Sahip, yönetici (admin) ve kullanıcı (agent) haklarını ayırın.' },
        { icon: ClipboardCheck, title: 'Merkezi bağlantı logları', desc: 'Kim, ne zaman, kaç dakika ve nasıl bağlandı bilgisini izleyin.' },
        { icon: KeyRound, title: 'Tek kullanımlık link ve API', desc: 'Müşteri cihazını tek linkle kaydedin, ERP sisteminizle eşitleyin.' },
      ]}
      overlayChipText="ERP Webhook & REST API · AES-256-GCM parola"
      onNavigate={onNavigate}
      features={[
        {
          eyebrow: 'Organizasyon yapısı',
          title: 'Müşteri ve şubeleri klasör ağacında toplayın',
          description:
            'Her müşteri için ana klasör ve şube/sunucu alt klasörleri oluşturun. Cihazların çevrimiçi durumu anlık olarak yenilenir; tek tıkla webden veya masaüstü Pro istemcisinden bağlanabilirsiniz.',
          bullets: [
            'Sınırsız müşteri klasörü ve alt klasör hiyerarşisi',
            'Yenileme gerektirmeyen canlı çevrimiçi/çevrimdışı takibi',
            'Ad veya 9 haneli koda göre anlık arama',
          ],
          screenshotBarTitle: 'AysDesk Professional — Klasör Ağacı',
          screenshotLabel: 'CİHAZ AĞACI – Klasör hiyerarşisi ve canlı çevrimiçi durumu',
          screenshotSrc: '/screenshots/pro-tree.png',
          screenshotSrcSet: '/screenshots/pro-tree.png 1x, /screenshots/pro-tree@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/pro-tree-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/pro-tree-mobile.png 1x, /screenshots/pro-tree-mobile@2x.png 2x',
          screenshotAlt: 'Müşteri ve şube alt klasör hiyerarşisi ile çevrimiçi cihaz durumu',
          caption: 'Sol paneldeki klasör ağacı altında her müşteriye bağlı makineler ve çevrimiçi durumları görülür.',
        },
        {
          eyebrow: 'Rol bazlı güvenlik ve denetim',
          title: 'Ekip yetkilerini ve bağlantı loglarını yönetin',
          description:
            'Yalnızca sahip ve yönetici (admin) rollerindeki kullanıcılar kayıtlı cihaz parolalarını görebilir ve Bağlantı Geçmişi sekmesini inceleyebilir. Normal destek personeli onay alarak bağlanır.',
          bullets: [
            'Sahip, Yönetici (Admin) ve Kullanıcı (Agent) rolleri',
            'Kimin hangi cihaza, ne zaman, ne kadar ve hangi yöntemle bağlandığı logu',
            'Sunucuda AES-256-GCM ile şifrelenmiş parola saklama',
          ],
          screenshotBarTitle: 'AysDesk Professional — Yetki & Bağlantı Logları',
          screenshotLabel: 'YETKİ YÖNETİMİ – Ekip hesapları ve rol bazlı parola kontrolü',
          screenshotSrc: '/screenshots/pro-rbac.png',
          screenshotSrcSet: '/screenshots/pro-rbac.png 1x, /screenshots/pro-rbac@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/pro-rbac-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/pro-rbac-mobile.png 1x, /screenshots/pro-rbac-mobile@2x.png 2x',
          screenshotAlt: 'AysDesk Professional ekip hesapları ve rol yönetimi ekranı',
          caption: 'Ekip hesapları rol bazında yönetilir; bağlantı loglarına yalnızca yetkili yöneticiler erişir.',
        },
        {
          eyebrow: 'ERP ve otomasyon',
          title: 'Tek kullanımlık kurulum linki ile cihazı otomatik ekleyin',
          description:
            'Müşteriye özel kurulum linki üretin; kullanıcı linkten indirdiği uygulamayı açtığı anda cihaz adı ve parolasıyla müşteri klasörüne kaydedilir. Webhook ile ERP kaydınız anında güncellenir.',
          bullets: [
            'Müşteriye özel süreli tek kullanımlık kurulum linki',
            'SolvocodeERP ve harici sistemler için API anahtarı + webhook',
            'Bağlantı testi ve otomatik cihaz parolası eşitlemesi',
          ],
          screenshotBarTitle: 'AysDesk Professional — API ve Webhook',
          screenshotLabel: 'API VE WEBHOOK – ERP entegrasyon ayarları ve bağlantı testi',
          screenshotSrc: '/screenshots/pro-webhook.png',
          screenshotSrcSet: '/screenshots/pro-webhook.png 1x, /screenshots/pro-webhook@2x.png 2x',
          mobileScreenshotSrc: '/screenshots/pro-webhook-mobile.png',
          mobileScreenshotSrcSet: '/screenshots/pro-webhook-mobile.png 1x, /screenshots/pro-webhook-mobile@2x.png 2x',
          screenshotAlt: 'AysDesk Professional API anahtarı ve webhook ayarları ekranı',
          caption: 'Entegrasyon ayarları üzerinden harici ERP sistemlerine güvenli webhook ve link üretimi bağlanır.',
        },
      ]}
      useCases={[
        {
          icon: Building2,
          title: 'ERP ve yazılım destek şirketleri',
          description: 'Yüzlerce kurumsal müşterinizin sunucu ve kasa terminallerini cari kart mantığıyla düzenli yönetin.',
        },
        {
          icon: ShieldCheck,
          title: 'İç BT ve sistem yöneticileri',
          description: 'Şube yöneticileriyle destek personeli arasında kayıtlı şifre ve bağlantı geçmişi erişim sınırını koruyun.',
        },
        {
          icon: ClipboardCheck,
          title: 'Denetim gerektiren operasyonlar',
          description: 'Hangi destek uzmanının ne zaman hangi müşteriye kaç dakika bağlandığını merkezi log tablosundan izleyin.',
        },
      ]}
      specs={[
        { id: 'client', label: 'İstemci uygulaması', value: `AysDeskPro.exe (${versionInfo}) ve Web Konsolu (/pro/connect)` },
        { id: 'roles', label: 'Yetki rolleri', value: 'Sahip (owner), Yönetici (admin), Kullanıcı (agent)' },
        { id: 'logs', label: 'Bağlantı geçmişi', value: 'Yalnızca Admin/Sahip erişimli API ve filtreli geçmiş tablosu' },
        { id: 'crypto', label: 'Şifre saklama ve oturum', value: 'Sunucuda saklanan cihaz ve tek kullanımlık link parolaları AES-256-GCM; canlı oturum WebRTC (DTLS)' },
        { id: 'api', label: 'Entegrasyon', value: 'X-AysDesk-Key REST API + Enroll Link + Webhook bildirimi' },
      ]}
      faqs={[
        {
          question: 'Normal destek kullanıcıları müşteri şifrelerini veya logları görebilir mi?',
          answer:
            'Hayır. Kullanıcı (agent) rolündeki destek personeli yalnızca onay alarak bağlanabilir; kayıtlı cihaz parolaları ile Bağlantı Geçmişi sekmesi yalnızca sahip ve yönetici (admin) rollerine açıktır.',
        },
        {
          question: 'Pro ile yapılan bağlantılar kişisel Geçmiş veya Son bağlantılar listeme düşer mi?',
          answer:
            'Hayır. Pro konsolundan veya AysDesk Professional istemcisinden yapılan bağlantılar yalnızca Pro Bağlantı Geçmişi tablosunda ve bağlanılan müşterinin kendi Geçmiş sekmesinde görüntülenir.',
        },
        {
          question: 'Müşteri manuel kurulum yapmadan cihazını listeme nasıl eklerim?',
          answer:
            'Pro konsolundaki İndirme Linkleri sekmesinden tek kullanımlık bir link üretip müşterinize gönderebilirsiniz. Linkten indirilen uygulama açıldığında cihaz ilgili klasöre otomatik kaydedilir.',
        },
        {
          question: 'Pro hesabım varsa kendi sunucumda çalıştırabilir miyim?',
          answer:
            'Evet. AysDesk Server’ı kendi altyapınıza kurduğunuzda Pro konsolu ve API entegrasyonları da doğrudan kendi sunucunuz üzerinden çalışır.',
        },
      ]}
      ctaTitle="Destek ekibinizi AysDesk Professional ile yönetin"
      ctaDescription="Merkezi cihaz ağacı, rol bazlı yetkiler ve ERP entegrasyonunu ekibiniz için hemen devreye alın."
    />
  );
};
