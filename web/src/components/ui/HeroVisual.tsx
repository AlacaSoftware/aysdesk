import React from 'react';
import { DeviceComposition } from './Card';

export type HeroVisualVariant = 'home' | 'standard' | 'pro' | 'server' | 'custom' | 'downloads';

export interface HeroVisualProps {
  variant: HeroVisualVariant;
  version?: string;
  sizeText?: string | null;
}

/**
 * Ekran görüntüsü dosya yolu ve boyut sözleşmesi:
 * Nihai yüksek çözünürlüklü ekran görüntüleri `public/screens/*.webp` (1600x1000, demo verili,
 * işletim sistemi filigransız) yoluna bırakıldığında aşağıdaki yollar doğrudan güncellenebilir.
 * TODO: Gerçek üretim ekran görüntüleri `public/screens/*.webp` (1600x1000) olarak hazırlandığında
 * aşağıdaki `/screenshots/*.png` varsayılan yolları `.webp` hedefleriyle değiştirilecek.
 */
export const HERO_SCREEN_ASSETS = {
  desktopHome: '/screenshots/desktop-home.png', // hedef: /screens/desktop-home.webp (1600x1000)
  desktopTabs: '/screenshots/desktop-tabs.png', // hedef: /screens/desktop-tabs.webp (1600x1000)
  connectPortrait: '/screenshots/connect-phone-portrait.png', // hedef: /screens/connect-mobile.webp
  proConsole: '/screenshots/pro-console.png', // hedef: /screens/pro-console.webp (1600x1000)
  serverAdmin: '/screenshots/server-admin.png', // hedef: /screens/server-admin.webp (1600x1000)
} as const;

export const HeroVisual: React.FC<HeroVisualProps> = ({
  variant,
  version,
  sizeText,
}) => {
  if (variant === 'home') {
    return (
      <div
        className="ds-hero-visual-slot"
        role="img"
        aria-label="AysDesk masaüstü istemcisi, mobil tarayıcı bağlantısı ve AysDesk Professional yönetim paneli kompozisyonu"
      >
        <DeviceComposition
          laptopSrc={HERO_SCREEN_ASSETS.desktopHome}
          laptopSrcSet="/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x"
          laptopAlt="AysDesk masaüstü bağlantı ekranı"
          phoneSrc={HERO_SCREEN_ASSETS.connectPortrait}
          phoneSrcSet="/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x"
          phoneAlt="AysDesk tarayıcı bağlantı ekranı 9 haneli oturum adresi"
          monitorSrc={HERO_SCREEN_ASSETS.proConsole}
          monitorSrcSet="/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x"
          monitorAlt="AysDesk Professional merkezi cihaz yönetim paneli"
        />
      </div>
    );
  }

  if (variant === 'standard') {
    return (
      <div className="ds-hero-visual-slot ds-hero-compose">
        <svg
          viewBox="0 0 800 600"
          width={800}
          height={600}
          className="ds-hero-svg"
          role="img"
          aria-label="AysDesk masaüstü istemcisi ile telefon arasında 9 haneli oturum kodu ile kurulan bağlantı şeması"
        >
          <defs>
            <clipPath id="hv-std-laptop">
              <rect x="44" y="108" width="448" height="280" rx="10" />
            </clipPath>
            <clipPath id="hv-std-phone">
              <rect x="572" y="182" width="168" height="276" rx="14" />
            </clipPath>
          </defs>

          {/* Arka çerçeve yüzeyi */}
          <rect x="16" y="24" width="768" height="552" rx="16" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />

          {/* Sol: Dizüstü bilgisayar (Düz 2px çizgi) */}
          <rect x="34" y="96" width="468" height="304" rx="14" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <image
            href={HERO_SCREEN_ASSETS.desktopHome}
            x="44"
            y="108"
            width="448"
            height="280"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-std-laptop)"
          />
          <rect x="44" y="108" width="448" height="280" rx="10" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          {/* Dizüstü tabanı */}
          <path d="M 22 400 L 514 400 L 502 418 L 34 418 Z" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />

          {/* Kesikli bağlantı çizgisi (Laptop <-> Telefon) */}
          <line x1="504" y1="264" x2="560" y2="264" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="504" cy="264" r="4" fill="var(--accent)" />
          <circle cx="560" cy="264" r="4" fill="var(--accent)" />

          {/* Sağ: Telefon çerçevesi */}
          <rect x="560" y="156" width="192" height="328" rx="24" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <rect x="634" y="168" width="44" height="4" rx="2" fill="#94a3b8" />
          <image
            href={HERO_SCREEN_ASSETS.connectPortrait}
            x="572"
            y="182"
            width="168"
            height="276"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-std-phone)"
          />
          <rect x="572" y="182" width="168" height="276" rx="14" fill="none" stroke="var(--border)" strokeWidth="1.5" />

          {/* Ortada 9 haneli örnek kod kartı */}
          <rect x="274" y="454" width="252" height="84" rx="12" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="300" cy="480" r="5" fill="var(--success)" />
          <text x="314" y="484" fill="var(--text-muted)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Oturum adresi (örnek)
          </text>
          <text x="300" y="520" fill="var(--text)" fontSize="24" fontWeight="700" letterSpacing="1.5" fontFamily="var(--font-mono)">
            482 910 334
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'pro') {
    return (
      <div className="ds-hero-visual-slot ds-hero-compose">
        <svg
          viewBox="0 0 800 600"
          width={800}
          height={600}
          className="ds-hero-svg"
          role="img"
          aria-label="Destek konsolu monitöründen müşteri bilgisayarına oturum sohbeti ve cihaz listesi ile bağlanan AysDesk Professional görünümü"
        >
          <defs>
            <clipPath id="hv-pro-monitor">
              <rect x="44" y="128" width="416" height="260" rx="8" />
            </clipPath>
            <clipPath id="hv-pro-laptop">
              <rect x="514" y="256" width="232" height="145" rx="6" />
            </clipPath>
          </defs>

          <rect x="16" y="24" width="768" height="552" rx="16" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />

          {/* Üstte kulaklık ikonu ve "Oturum sohbeti" balonu */}
          <g transform="translate(310, 46)">
            <rect x="0" y="0" width="222" height="52" rx="12" fill="#eff4ff" stroke="var(--accent)" strokeWidth="2" />
            {/* Basit tek renk kulaklık çizimi */}
            <path d="M 22 30 A 11 11 0 0 1 44 30" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
            <rect x="18" y="28" width="6" height="11" rx="2" fill="none" stroke="var(--accent)" strokeWidth="2" />
            <rect x="42" y="28" width="6" height="11" rx="2" fill="none" stroke="var(--accent)" strokeWidth="2" />
            <text x="60" y="23" fill="var(--accent)" fontSize="13" fontWeight="600" fontFamily="var(--font-sans)">
              Oturum sohbeti
            </text>
            <text x="60" y="40" fill="var(--text-muted)" fontSize="12" fontFamily="var(--font-sans)">
              Destek uzmanı bağlı · Onaylı
            </text>
          </g>

          {/* Sol: Büyük destek konsolu monitörü */}
          <rect x="34" y="116" width="436" height="288" rx="12" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <image
            href={HERO_SCREEN_ASSETS.proConsole}
            x="44"
            y="128"
            width="416"
            height="260"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-pro-monitor)"
          />
          <rect x="44" y="128" width="416" height="260" rx="8" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          {/* Monitör ayağı */}
          <line x1="252" y1="404" x2="252" y2="442" stroke="#1e293b" strokeWidth="2" />
          <line x1="192" y1="442" x2="312" y2="442" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
          <text x="44" y="476" fill="var(--text-muted)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Destek konsolu · Klasör ağacı ve cihaz listesi
          </text>

          {/* Oturum bağlantı çizgisi (Monitör <-> Müşteri Laptopu) */}
          <path d="M 472 280 C 488 280, 488 328, 504 328" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="472" cy="280" r="4" fill="var(--accent)" />
          <circle cx="504" cy="328" r="4" fill="var(--success)" />

          {/* Sağ: Müşteri dizüstü bilgisayarı */}
          <rect x="504" y="246" width="252" height="166" rx="10" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <image
            href={HERO_SCREEN_ASSETS.desktopTabs}
            x="514"
            y="256"
            width="232"
            height="145"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-pro-laptop)"
          />
          <rect x="514" y="256" width="232" height="145" rx="6" fill="none" stroke="var(--border)" strokeWidth="1.5" />
          <path d="M 494 412 L 766 412 L 756 426 L 504 426 Z" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" strokeLinejoin="round" />
          <text x="514" y="456" fill="var(--text-muted)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Müşteri cihazı · Uzak oturum
          </text>

          {/* Alt bilgi satırı */}
          <rect x="44" y="502" width="712" height="48" rx="10" fill="var(--bg-alt)" stroke="var(--border)" strokeWidth="1.5" />
          <circle cx="68" cy="526" r="5" fill="var(--success)" />
          <text x="84" y="531" fill="var(--text)" fontSize="14" fontWeight="500" fontFamily="var(--font-sans)">
            Rol bazlı yetki · Bağlantı geçmişi yalnız Yönetici / Sahip erişimine açık
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'server') {
    return (
      <div className="ds-hero-visual-slot ds-hero-compose">
        <svg
          viewBox="0 0 800 600"
          width={800}
          height={600}
          className="ds-hero-svg"
          role="img"
          aria-label="8787 ve 8788 portlarını sunan AysDesk Server rafı, Docker ve Windows Server rozetleri ile yönetim paneli görünümü"
        >
          <defs>
            <clipPath id="hv-srv-admin">
              <rect x="336" y="132" width="416" height="260" rx="8" />
            </clipPath>
          </defs>

          <rect x="16" y="24" width="768" height="552" rx="16" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />

          {/* Üst port ve platform rozetleri (marka logosu çizilmez, düz metin) */}
          <rect x="44" y="52" width="106" height="32" rx="4" fill="#eff4ff" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="97" y="73" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="600" fontFamily="var(--font-mono)">
            Port 8787
          </text>
          <rect x="160" y="52" width="106" height="32" rx="4" fill="#eff4ff" stroke="var(--accent)" strokeWidth="1.5" />
          <text x="213" y="73" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="600" fontFamily="var(--font-mono)">
            Port 8788
          </text>
          <rect x="336" y="52" width="84" height="32" rx="4" fill="var(--bg-alt)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="378" y="73" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Docker
          </text>
          <rect x="430" y="52" width="136" height="32" rx="4" fill="var(--bg-alt)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="498" y="73" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Windows Server
          </text>

          {/* Sol: 4 üniteli düz çizim sunucu rafı */}
          <rect x="44" y="116" width="222" height="296" rx="12" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          {[0, 1, 2, 3].map((unit) => {
            const y = 136 + unit * 66;
            return (
              <g key={unit}>
                <rect x="60" y={y} width="190" height="52" rx="6" fill="var(--bg)" stroke="#1e293b" strokeWidth="1.75" />
                <circle cx="80" cy={y + 26} r="4.5" fill={unit < 3 ? 'var(--success)' : 'var(--accent)'} />
                <circle cx="96" cy={y + 26} r="3.5" fill="var(--accent)" />
                <line x1="118" y1={y + 20} x2="230" y2={y + 20} stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
                <line x1="118" y1={y + 32} x2="196" y2={y + 32} stroke="var(--border)" strokeWidth="2" strokeLinecap="round" />
              </g>
            );
          })}

          {/* Sunucudan yönetim paneline çizgi */}
          <line x1="266" y1="248" x2="326" y2="248" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 5" />
          <circle cx="266" cy="248" r="4" fill="var(--accent)" />
          <circle cx="326" cy="248" r="4" fill="var(--accent)" />

          {/* Sağ: Yönetim paneli ekran görüntüsü */}
          <rect x="326" y="116" width="436" height="288" rx="12" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <image
            href={HERO_SCREEN_ASSETS.serverAdmin}
            x="336"
            y="132"
            width="416"
            height="260"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-srv-admin)"
          />
          <rect x="336" y="132" width="416" height="260" rx="8" fill="none" stroke="var(--border)" strokeWidth="1.5" />

          {/* Sunucudan istemci düğümlerine giden çizgiler */}
          <path d="M 155 412 L 155 466 L 260 466" fill="none" stroke="var(--accent)" strokeWidth="2" />
          <path d="M 155 466 L 155 516 L 260 516" fill="none" stroke="var(--accent)" strokeWidth="2" />
          <path d="M 544 404 L 544 466 L 460 466" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5 5" />

          {/* İstemci kutuları */}
          <rect x="260" y="446" width="196" height="40" rx="8" fill="var(--bg)" stroke="#1e293b" strokeWidth="1.75" />
          <text x="358" y="471" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Masaüstü İstemcileri
          </text>
          <rect x="260" y="496" width="196" height="40" rx="8" fill="var(--bg)" stroke="#1e293b" strokeWidth="1.75" />
          <text x="358" y="521" textAnchor="middle" fill="var(--text)" fontSize="13" fontWeight="500" fontFamily="var(--font-sans)">
            Web / Pro Konsolu
          </text>
          <rect x="490" y="446" width="262" height="90" rx="8" fill="var(--bg-alt)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="510" y="476" fill="var(--text)" fontSize="13" fontWeight="600" fontFamily="var(--font-sans)">
            Ağ Güvenliği Aktif
          </text>
          <text x="510" y="500" fill="var(--text-muted)" fontSize="12.5" fontFamily="var(--font-sans)">
            CIDR IP beyaz listesi · LAN-Only
          </text>
          <text x="510" y="520" fill="var(--text-muted)" fontSize="12.5" fontFamily="var(--font-sans)">
            Kendi veri dizininizde kalıcı kayıt
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'custom') {
    return (
      <div className="ds-hero-visual-slot ds-hero-compose">
        <svg
          viewBox="0 0 800 600"
          width={800}
          height={600}
          className="ds-hero-svg"
          role="img"
          aria-label="Özel Marka Oluşturucu formu ile üretilen kurumsal logolu Windows istemci penceresi ve FirmaAdiniz.exe paketi şeması"
        >
          <defs>
            <clipPath id="hv-cust-win">
              <rect x="430" y="138" width="320" height="200" rx="6" />
            </clipPath>
          </defs>

          <rect x="16" y="24" width="768" height="552" rx="16" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />

          {/* Sol: Oluşturucu Form Kartı */}
          <rect x="42" y="76" width="296" height="312" rx="12" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          <text x="64" y="110" fill="var(--text)" fontSize="15" fontWeight="600" fontFamily="var(--font-sans)">
            1. Marka ve görünüm
          </text>
          <text x="64" y="136" fill="var(--text-muted)" fontSize="12" fontFamily="var(--font-sans)">
            Uygulama adı
          </text>
          <rect x="64" y="144" width="252" height="34" rx="6" fill="var(--bg)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="76" y="166" fill="var(--text)" fontSize="13" fontFamily="var(--font-sans)">
            FirmaDesk
          </text>

          <text x="64" y="202" fill="var(--text-muted)" fontSize="12" fontFamily="var(--font-sans)">
            Kurumsal vurgu rengi
          </text>
          {['#2563EB', '#1D4FD8', '#0F766E', '#15803D', '#B91C1C', '#B45309', '#4338CA', '#1F2328'].map((hex, i) => (
            <circle
              key={hex}
              cx={74 + i * 32}
              cy={222}
              r={i === 0 ? 10 : 8}
              fill={hex}
              stroke={i === 0 ? '#1a1a1a' : 'none'}
              strokeWidth={i === 0 ? 2 : 0}
            />
          ))}

          <text x="64" y="264" fill="var(--text-muted)" fontSize="12" fontFamily="var(--font-sans)">
            Sunucu ve güvenlik kilidi
          </text>
          <rect x="64" y="274" width="252" height="32" rx="6" fill="var(--bg)" stroke="var(--border)" strokeWidth="1.5" />
          <text x="76" y="294" fill="var(--text-muted)" fontSize="12" fontFamily="var(--font-mono)">
            wss://destek.ornekfirma.com
          </text>
          <rect x="64" y="322" width="168" height="36" rx="18" fill="var(--accent)" />
          <text x="148" y="345" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="600" fontFamily="var(--font-sans)">
            Özel EXE Oluştur
          </text>

          {/* Arada ok */}
          <line x1="348" y1="232" x2="404" y2="232" stroke="var(--accent)" strokeWidth="2" />
          <polyline points="394,222 406,232 394,242" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {/* Sağ: Üretilen Marka Uygulama Penceresi */}
          <rect x="418" y="76" width="344" height="278" rx="12" fill="var(--bg)" stroke="#1e293b" strokeWidth="2" />
          {/* Üst kurumsal bar (logo placeholder + seçilen renk) */}
          <path d="M 418 88 A 12 12 0 0 1 430 76 L 750 76 A 12 12 0 0 1 762 88 L 762 126 L 418 126 Z" fill="var(--accent)" />
          <rect x="434" y="88" width="26" height="26" rx="6" fill="#ffffff" />
          <text x="447" y="106" textAnchor="middle" fill="var(--accent)" fontSize="13" fontWeight="700" fontFamily="var(--font-sans)">
            F
          </text>
          <text x="470" y="106" fill="#ffffff" fontSize="14" fontWeight="600" fontFamily="var(--font-sans)">
            FirmaDesk · Örnek Holding A.Ş.
          </text>
          <image
            href={HERO_SCREEN_ASSETS.desktopHome}
            x="430"
            y="138"
            width="320"
            height="200"
            preserveAspectRatio="xMidYMin slice"
            clipPath="url(#hv-cust-win)"
          />
          <rect x="430" y="138" width="320" height="200" rx="6" fill="none" stroke="var(--border)" strokeWidth="1.5" />

          {/* Altta "FirmaAdiniz.exe" dosya kartı */}
          <line x1="590" y1="354" x2="590" y2="432" stroke="var(--accent)" strokeWidth="2" strokeDasharray="5 5" />
          <rect x="264" y="432" width="368" height="96" rx="12" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
          {/* Düz dosya ikonu */}
          <path d="M 294 454 L 324 454 L 336 466 L 336 508 L 294 508 Z" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
          <polyline points="324,454 324,466 336,466" fill="none" stroke="var(--accent)" strokeWidth="2" />
          <text x="356" y="476" fill="var(--text)" fontSize="16" fontWeight="700" fontFamily="var(--font-mono)">
            FirmaAdiniz.exe
          </text>
          <text x="356" y="500" fill="var(--text-muted)" fontSize="13" fontFamily="var(--font-sans)">
            Logo, sunucu adresi ve IP kuralları gömülü tek paket
          </text>
        </svg>
      </div>
    );
  }

  // variant === 'downloads'
  return (
    <div className="ds-hero-visual-slot ds-hero-compose">
      <svg
        viewBox="0 0 800 600"
        width={800}
        height={600}
        className="ds-hero-svg"
        role="img"
        aria-label="Windows indirme kartı, güncel sürüm bilgisi ve dört AysDesk dağıtım paketinin özeti"
      >
        <rect x="16" y="24" width="768" height="552" rx="16" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />

        {/* Ana Windows indirme kartı */}
        <rect x="76" y="76" width="648" height="276" rx="16" fill="var(--bg-alt)" stroke="#1e293b" strokeWidth="2" />
        {/* Basit tek renk Windows 4-kare pencere ikonu */}
        <g transform="translate(116, 118)">
          <rect x="0" y="0" width="26" height="26" rx="3" fill="var(--accent)" />
          <rect x="32" y="0" width="26" height="26" rx="3" fill="var(--accent)" />
          <rect x="0" y="32" width="26" height="26" rx="3" fill="var(--accent)" />
          <rect x="32" y="32" width="26" height="26" rx="3" fill="var(--accent)" />
        </g>

        <text x="200" y="144" fill="var(--text)" fontSize="24" fontWeight="700" fontFamily="var(--font-sans)">
          AysDesk.exe
        </text>
        <text x="200" y="172" fill="var(--text-muted)" fontSize="15" fontFamily="var(--font-sans)">
          Windows 10 / Windows 11 (64-bit) · Kurulum gerektirmez
        </text>

        <rect x="116" y="216" width="220" height="44" rx="8" fill="var(--bg)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="134" y="243" fill="var(--text-muted)" fontSize="14" fontFamily="var(--font-sans)">
          Sürüm:{' '}
          <tspan fill="var(--text)" fontWeight="600" fontFamily="var(--font-mono)">
            {version || '—'}
          </tspan>
        </text>

        <rect x="352" y="216" width="210" height="44" rx="8" fill="var(--bg)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="370" y="243" fill="var(--text-muted)" fontSize="14" fontFamily="var(--font-sans)">
          Boyut:{' '}
          <tspan fill="var(--text)" fontWeight="600" fontFamily="var(--font-mono)">
            {sizeText || 'Canlı pakette'}
          </tspan>
        </text>

        <circle cx="124" cy="304" r="5" fill="var(--success)" />
        <text x="138" y="309" fill="var(--text-muted)" fontSize="14" fontFamily="var(--font-sans)">
          Doğrudan çalıştırılabilir taşınabilir istemci · Otomatik güncelleme
        </text>

        {/* Alt: 4 ürün küçük ikon sırası */}
        {[
          { name: 'AysDesk', sub: 'Masaüstü EXE' },
          { name: 'Professional', sub: 'Destek Konsolu' },
          { name: 'Server', sub: 'Docker / Win' },
          { name: 'Özel Marka', sub: 'Markalı EXE' },
        ].map((item, idx) => {
          const x = 76 + idx * 166;
          return (
            <g key={item.name}>
              <rect x={x} y="392" width="150" height="124" rx="12" fill="var(--bg)" stroke="var(--border)" strokeWidth="2" />
              <rect x={x + 18} y="412" width="32" height="32" rx="8" fill="#eff4ff" stroke="var(--accent)" strokeWidth="1.5" />
              <circle cx={x + 34} cy="428" r="5" fill="var(--accent)" />
              <text x={x + 18} y="472" fill="var(--text)" fontSize="14" fontWeight="600" fontFamily="var(--font-sans)">
                {item.name}
              </text>
              <text x={x + 18} y="494" fill="var(--text-muted)" fontSize="12.5" fontFamily="var(--font-sans)">
                {item.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
