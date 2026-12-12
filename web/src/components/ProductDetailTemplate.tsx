import React from 'react';
import { Activity, Check, Lock, LucideIcon, Monitor, ShieldCheck, Zap } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  DataTable,
  DeviceComposition,
  type DeviceCompositionProps,
  Eyebrow,
  FaqAccordion,
  InlineLink,
  OtherProductsSection,
  ProductBreadcrumb,
  ProductSubTabs,
  Reveal,
  ScreenshotFrame,
  ScreenshotPlaceholder,
  StickyMobileCta,
  type FaqEntry,
  type ProductSlug,
} from './ui';

export interface ProductFeatureBlock {
  eyebrow?: string;
  title: string;
  description: string;
  bullets?: string[];
  screenshotLabel: string;
  screenshotSrc?: string;
  screenshotSrcSet?: string;
  mobileScreenshotSrc?: string;
  mobileScreenshotSrcSet?: string;
  screenshotBarTitle?: string;
  screenshotAlt?: string;
  caption?: string;
}

export interface ProductUseCase {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface ProductSpecRow {
  id: string;
  label: string;
  value: string;
}

export interface ProductBenefitItem {
  icon?: LucideIcon;
  title: string;
  desc: string;
}

export interface ProductPageTemplateProps {
  slug: ProductSlug;
  productName: string;
  eyebrow: string;
  title: string;
  description: string;
  checklist: string[];
  primaryAction?: {
    label?: string;
    href?: string;
    downloadFilename?: string;
    onClick?: () => void;
    unavailable?: boolean;
  };
  secondaryButton?: { label: string; onClick: () => void };
  secondaryLink?: { label: string; href: string; onClick?: () => void; external?: boolean };
  metaLine: string;
  heroScreenshotLabel: string;
  heroScreenshotSrc?: string;
  heroScreenshotSrcSet?: string;
  mobileHeroScreenshotSrc?: string;
  mobileHeroScreenshotSrcSet?: string;
  heroScreenshotBarTitle?: string;
  heroScreenshotAlt?: string;
  deviceComposition?: DeviceCompositionProps;
  benefitStrip?: ProductBenefitItem[];
  overlayChipText?: string;
  onNavigate: (path: string) => void;
  interactiveSection?: React.ReactNode;
  features: ProductFeatureBlock[];
  useCases: ProductUseCase[];
  specs: ProductSpecRow[];
  faqs: FaqEntry[];
  ctaTitle: string;
  ctaDescription: string;
}

const DEFAULT_BENEFIT_ICONS: LucideIcon[] = [Zap, ShieldCheck, Lock, Monitor];

function renderFeatureVisual(feat: ProductFeatureBlock, priority = false) {
  if (feat.screenshotSrc) {
    return (
      <ScreenshotFrame
        priority={priority}
        barTitle={feat.screenshotBarTitle}
        src={feat.screenshotSrc}
        srcSet={feat.screenshotSrcSet}
        mobileSrc={feat.mobileScreenshotSrc}
        mobileSrcSet={feat.mobileScreenshotSrcSet}
        alt={feat.screenshotAlt || feat.screenshotLabel}
        caption={feat.caption}
      />
    );
  }
  return <ScreenshotPlaceholder label={feat.screenshotLabel} caption={feat.caption} />;
}

export const ProductDetailTemplate: React.FC<ProductPageTemplateProps> = ({
  slug,
  productName,
  eyebrow,
  title,
  description,
  checklist,
  primaryAction,
  secondaryButton,
  secondaryLink,
  metaLine,
  heroScreenshotLabel,
  heroScreenshotSrc,
  heroScreenshotSrcSet,
  heroScreenshotAlt,
  deviceComposition,
  benefitStrip,
  overlayChipText,
  onNavigate,
  interactiveSection,
  features,
  useCases,
  specs,
  faqs,
  ctaTitle,
  ctaDescription,
}) => {
  const effectiveComposition: DeviceCompositionProps = deviceComposition || {
    laptopSrc: heroScreenshotSrc || '/screenshots/desktop-home.png',
    laptopSrcSet:
      heroScreenshotSrcSet || '/screenshots/desktop-home.png 1x, /screenshots/desktop-home@2x.png 2x',
    laptopAlt: heroScreenshotAlt || heroScreenshotLabel,
    phoneSrc: '/screenshots/connect-phone-portrait.png',
    phoneSrcSet:
      '/screenshots/connect-phone-portrait.png 1x, /screenshots/connect-phone-portrait.png 2x',
    phoneAlt: `${productName} mobil web bağlantı görünümü`,
    monitorSrc: '/screenshots/pro-console.png',
    monitorSrcSet: '/screenshots/pro-console.png 1x, /screenshots/pro-console@2x.png 2x',
    monitorAlt: `${productName} yönetim ve oturum görünümü`,
  };

  const resolvedBenefits: ProductBenefitItem[] =
    benefitStrip && benefitStrip.length > 0
      ? benefitStrip
      : [
          ...checklist.slice(0, 3).map((item, idx) => ({
            icon: DEFAULT_BENEFIT_ICONS[idx % DEFAULT_BENEFIT_ICONS.length],
            title: item,
            desc: `${productName} kurulumu ve günlük destek akışında hazır çalışır.`,
          })),
          {
            icon: Lock,
            title: 'WebRTC (DTLS) şifreleme',
            desc: 'Canlı görüntü ve kontrol kanalı şifreli oturum üzerinden aktarılır.',
          },
        ];

  const featA = features[0];
  const featB = features[1];
  const featC = features[2];
  const extraFeatures = features.slice(3);

  // Arka plan ritmi: her bölüm bir öncekinden farklı zeminde yer alır.
  // interactiveSection varsa: Hero (tint) -> Faydalar (white) -> Interactive (tint) -> Blok A (white) -> Blok B (brand overflow) -> Blok C (white)
  // interactiveSection yoksa: Hero (tint) -> Faydalar (white) -> Blok A (tint) -> Blok B (brand overflow) -> Blok C (white)
  const featABandClass = interactiveSection ? 'ds-band-white' : 'ds-band-tint';
  const darkAfterOverflow = !featC && Boolean(featB);

  return (
    <div>
      {/* 1. HERO (85vh+ Açık Mavi #F1F5FF + %6 Daire + Cihaz Kompozisyonu) */}
      <section className="ds-hero-band">
        <div className="ds-hero-circle" aria-hidden="true" />
        <div className="ds-container" style={{ position: 'relative', zIndex: 2 }}>
          <ProductBreadcrumb productName={productName} onNavigate={onNavigate} />

          <div
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center"
            style={{ marginTop: 'var(--space-16)' }}
          >
            <div className="lg:col-span-5">
              <Eyebrow>{eyebrow}</Eyebrow>
              <h1 className="ds-hero-h1">{title}</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)', fontSize: '17px' }}>
                {description}
              </p>

              <ul
                style={{
                  listStyle: 'none',
                  margin: 'var(--space-24) 0 0 0',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-8)',
                }}
              >
                {checklist.map((item) => (
                  <li
                    key={item}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-8)',
                      fontSize: '15px',
                      color: 'var(--text)',
                    }}
                  >
                    <Check
                      size={18}
                      strokeWidth={2}
                      style={{ color: 'var(--success)', flexShrink: 0 }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 'var(--space-16)',
                  marginTop: 'var(--space-32)',
                }}
              >
                {primaryAction?.unavailable ? (
                  <Badge>Sürüm hazırlanıyor</Badge>
                ) : primaryAction?.onClick ? (
                  <Button
                    variant="primary"
                    size="lg"
                    mobileFullWidth
                    onClick={primaryAction.onClick}
                  >
                    {primaryAction.label || 'İndir'}
                  </Button>
                ) : primaryAction?.href ? (
                  <ButtonLink
                    href={primaryAction.href}
                    download={primaryAction.downloadFilename}
                    target={primaryAction.downloadFilename ? undefined : '_blank'}
                    rel={primaryAction.downloadFilename ? undefined : 'noopener noreferrer'}
                    variant="primary"
                    size="lg"
                    mobileFullWidth
                  >
                    {primaryAction.label || 'İndir'}
                  </ButtonLink>
                ) : null}

                {secondaryButton && (
                  <Button
                    variant="secondary"
                    size="lg"
                    mobileFullWidth
                    onClick={secondaryButton.onClick}
                  >
                    {secondaryButton.label}
                  </Button>
                )}

                {secondaryLink &&
                  (secondaryLink.external ? (
                    <InlineLink
                      href={secondaryLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {secondaryLink.label}
                    </InlineLink>
                  ) : (
                    <InlineLink
                      href={secondaryLink.href}
                      onClick={(e) => {
                        e.preventDefault();
                        if (secondaryLink.onClick) secondaryLink.onClick();
                        else onNavigate(secondaryLink.href);
                      }}
                    >
                      {secondaryLink.label}
                    </InlineLink>
                  ))}
              </div>

              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                {metaLine}
              </p>
            </div>

            <div className="lg:col-span-7">
              <DeviceComposition {...effectiveComposition} />
            </div>
          </div>
        </div>
      </section>

      {/* Yatay Ürün Sekmeleri (Non-Sticky) */}
      <ProductSubTabs activeSlug={slug} onNavigate={onNavigate} />

      {/* 2. FAYDA ŞERİDİ (Beyaz) */}
      <section className="ds-band-white" style={{ paddingBlock: 'var(--space-48)' }}>
        <div className="ds-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {resolvedBenefits.map((item, idx) => {
              const Icon = item.icon || DEFAULT_BENEFIT_ICONS[idx % DEFAULT_BENEFIT_ICONS.length];
              return (
                <div
                  key={item.title}
                  style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <Icon
                    size={24}
                    strokeWidth={1.75}
                    style={{ color: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                  <div
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      lineHeight: 1.25,
                      letterSpacing: '-0.015em',
                      color: 'var(--text)',
                    }}
                  >
                    {item.title}
                  </div>
                  <p className="ds-muted" style={{ margin: 0 }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2B. Opsiyonel Etkileşimli Alan (/server Hızlı Kurulum veya /custom Marka Oluşturucu — Açık Mavi #F1F5FF) */}
      {interactiveSection && (
        <section id="hizli-kurulum" className="ds-band-tint">
          <div className="ds-container">{interactiveSection}</div>
        </section>
      )}

      {/* 3A. ÖZELLİK BLOK A (Zigzag: Sol %60 Büyük Görsel, Sağ Metin) */}
      {featA && (
        <section className={featABandClass}>
          <div className="ds-container">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-7">{renderFeatureVisual(featA)}</div>
                <div className="lg:col-span-5">
                  {featA.eyebrow && <Eyebrow>{featA.eyebrow}</Eyebrow>}
                  <h2 className="ds-marketing-h2">{featA.title}</h2>
                  <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                    {featA.description}
                  </p>
                  {featA.bullets && featA.bullets.length > 0 && (
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 'var(--space-16) 0 0 0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      {featA.bullets.map((b) => (
                        <li
                          key={b}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            fontSize: '15px',
                          }}
                        >
                          <Check
                            size={18}
                            strokeWidth={2}
                            style={{ color: 'var(--success)', flexShrink: 0, marginTop: '3px' }}
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 3B. ÖZELLİK BLOK B (Tam Genişlik Marka Mavisi #2563EB + Alt Bandı Taşan Görsel) */}
      {featB && (
        <section className="ds-band-overflow-top">
          <div className="ds-container">
            <Reveal>
              <div style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
                {featB.eyebrow && <Eyebrow>{featB.eyebrow}</Eyebrow>}
                <h2 className="ds-marketing-h2">{featB.title}</h2>
                <p
                  className="ds-muted"
                  style={{ marginTop: 'var(--space-16)', fontSize: '17px' }}
                >
                  {featB.description}
                </p>
              </div>

              {featB.bullets && featB.bullets.length > 0 && (
                <div
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                  style={{ marginTop: 'var(--space-32)' }}
                >
                  {featB.bullets.slice(0, 3).map((b) => (
                    <div
                      key={b}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        fontSize: '15px',
                        fontWeight: 500,
                      }}
                    >
                      <Check
                        size={18}
                        strokeWidth={2}
                        style={{ color: '#ffffff', flexShrink: 0, marginTop: '3px' }}
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              )}

              <div
                className="ds-band-overflow-visual"
                style={{ maxWidth: '1040px', marginInline: 'auto' }}
              >
                {renderFeatureVisual({ ...featB, caption: undefined })}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* 3C. ÖZELLİK BLOK C (Beyaz Zemin, Ters Zigzag + Üzerine Bindirilmiş Durum Kartı) */}
      {featC && (
        <section
          className={`ds-band-white ${featB ? 'ds-band-after-overflow' : ''}`.trim()}
        >
          <div className="ds-container">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-5">
                  {featC.eyebrow && <Eyebrow>{featC.eyebrow}</Eyebrow>}
                  <h2 className="ds-marketing-h2">{featC.title}</h2>
                  <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                    {featC.description}
                  </p>
                  {featC.bullets && featC.bullets.length > 0 && (
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: 0,
                        margin: 'var(--space-16) 0 0 0',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      {featC.bullets.map((b) => (
                        <li
                          key={b}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '8px',
                            fontSize: '15px',
                          }}
                        >
                          <Check
                            size={18}
                            strokeWidth={2}
                            style={{ color: 'var(--success)', flexShrink: 0, marginTop: '3px' }}
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="lg:col-span-7" style={{ position: 'relative' }}>
                  {renderFeatureVisual(featC)}
                  <div className="ds-overlay-chip">
                    <Activity
                      size={18}
                      strokeWidth={2}
                      style={{ color: 'var(--success)' }}
                      aria-hidden="true"
                    />
                    <span>{overlayChipText || `${productName} · WebRTC DTLS oturum`}</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Olası 4. özellik bloğu varsa sırayı bozmadan göster */}
      {extraFeatures.map((feat, idx) => (
        <section
          key={feat.title}
          className={idx % 2 === 0 ? 'ds-band-tint' : 'ds-band-white'}
        >
          <div className="ds-container">
            <Reveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                <div className="lg:col-span-5">
                  {feat.eyebrow && <Eyebrow>{feat.eyebrow}</Eyebrow>}
                  <h2 className="ds-marketing-h2">{feat.title}</h2>
                  <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
                    {feat.description}
                  </p>
                </div>
                <div className="lg:col-span-7">{renderFeatureVisual(feat)}</div>
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      {/* 4. BU ÜRÜN KİMİN İÇİN? (Tek Koyu #0F172A Bant) */}
      <section className={`ds-band-dark ${darkAfterOverflow ? 'ds-band-after-overflow' : ''}`.trim()}>
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-48)' }}>
              <Eyebrow>Kullanım senaryoları</Eyebrow>
              <h2 className="ds-marketing-h2">Bu ürün kimin için?</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {useCases.map(({ icon: Icon, title: ucTitle, description: ucDesc }) => (
                <div
                  key={ucTitle}
                  style={{
                    borderTop: '1px solid rgba(148, 163, 184, 0.25)',
                    paddingTop: 'var(--space-24)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <Icon size={24} strokeWidth={1.75} style={{ color: '#60a5fa' }} aria-hidden="true" />
                  <h3 className="ds-h3" style={{ color: '#ffffff' }}>
                    {ucTitle}
                  </h3>
                  <p className="ds-muted">{ucDesc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. TEKNİK ÖZELLİKLER TABLOSU (Beyaz) */}
      <section className="ds-band-white">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Teknik özet</Eyebrow>
              <h2 className="ds-marketing-h2">Teknik özellikler</h2>
            </div>

            <DataTable
              caption={`${productName} teknik özellikler`}
              rows={specs}
              columns={[
                {
                  key: 'label',
                  header: 'Özellik',
                  render: (r) => <span style={{ fontWeight: 600 }}>{r.label}</span>,
                },
                { key: 'value', header: 'Değer' },
              ]}
            />
          </Reveal>
        </div>
      </section>

      {/* 6. ÜRÜNE ÖZEL SSS (Açık Mavi #F1F5FF) */}
      <section className="ds-band-tint">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
              <Eyebrow>Sık sorulan sorular</Eyebrow>
              <h2 className="ds-marketing-h2">{productName} hakkında sorular</h2>
            </div>
            <div style={{ maxWidth: '860px' }}>
              <FaqAccordion items={faqs} idPrefix={`faq-${slug}`} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. DİĞER ÜRÜNLER (Beyaz) */}
      <OtherProductsSection excludeSlug={slug} onNavigate={onNavigate} surface="white" />

      {/* 8. KAPANIŞ CTA BANDI (Marka Mavisi #2563EB) */}
      <section className="ds-band-brand" data-cta-band="true">
        <div className="ds-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-24)',
            }}
          >
            <div className="ds-prose">
              <h2 className="ds-marketing-h2">{ctaTitle}</h2>
              <p className="ds-muted" style={{ marginTop: '12px', fontSize: '18px' }}>
                {ctaDescription}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-24)' }}>
              <Button
                variant="inverse"
                size="lg"
                mobileFullWidth
                onClick={() => onNavigate('/downloads')}
              >
                İndir
              </Button>
              <InlineLink href="tel:+902163546400" inverse>
                Satış ile iletişime geç
              </InlineLink>
            </div>
          </div>
        </div>
      </section>

      <StickyMobileCta onAction={() => onNavigate('/downloads')} />
    </div>
  );
};
