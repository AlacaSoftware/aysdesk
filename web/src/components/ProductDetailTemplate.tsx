import React from 'react';
import { Check, LucideIcon } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  DataTable,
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
  onNavigate: (path: string) => void;
  interactiveSection?: React.ReactNode;
  features: ProductFeatureBlock[];
  useCases: ProductUseCase[];
  specs: ProductSpecRow[];
  faqs: FaqEntry[];
  ctaTitle: string;
  ctaDescription: string;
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
  mobileHeroScreenshotSrc,
  mobileHeroScreenshotSrcSet,
  heroScreenshotBarTitle,
  heroScreenshotAlt,
  onNavigate,
  interactiveSection,
  features,
  useCases,
  specs,
  faqs,
  ctaTitle,
  ctaDescription,
}) => {
  const featuresBandClass = interactiveSection ? 'ds-band-tint' : 'ds-band-white';

  return (
    <div>
      {/* 1. HERO (Açık Mavi #F1F5FF) */}
      <section className="ds-band-tint" style={{ borderTop: 0 }}>
        <div className="ds-container">
          <ProductBreadcrumb productName={productName} onNavigate={onNavigate} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <Eyebrow>{eyebrow}</Eyebrow>
              <h1 className="ds-hero-h1">{title}</h1>
              <p className="ds-body" style={{ marginTop: 'var(--space-16)' }}>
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
                  gap: 'var(--space-12)',
                  marginTop: 'var(--space-24)',
                }}
              >
                {primaryAction?.unavailable ? (
                  <Badge>Sürüm hazırlanıyor</Badge>
                ) : primaryAction?.onClick ? (
                  <Button variant="primary" mobileFullWidth onClick={primaryAction.onClick}>
                    {primaryAction.label || 'İndir'}
                  </Button>
                ) : primaryAction?.href ? (
                  <ButtonLink
                    href={primaryAction.href}
                    download={primaryAction.downloadFilename}
                    target={primaryAction.downloadFilename ? undefined : '_blank'}
                    rel={primaryAction.downloadFilename ? undefined : 'noopener noreferrer'}
                    variant="primary"
                    mobileFullWidth
                  >
                    {primaryAction.label || 'İndir'}
                  </ButtonLink>
                ) : null}

                {secondaryButton && (
                  <Button variant="secondary" mobileFullWidth onClick={secondaryButton.onClick}>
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
                        if (secondaryLink.onClick) {
                          e.preventDefault();
                          secondaryLink.onClick();
                        } else {
                          e.preventDefault();
                          onNavigate(secondaryLink.href);
                        }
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
              {heroScreenshotSrc ? (
                <ScreenshotFrame
                  priority
                  barTitle={heroScreenshotBarTitle}
                  src={heroScreenshotSrc}
                  srcSet={heroScreenshotSrcSet}
                  mobileSrc={mobileHeroScreenshotSrc}
                  mobileSrcSet={mobileHeroScreenshotSrcSet}
                  alt={heroScreenshotAlt || heroScreenshotLabel}
                />
              ) : (
                <ScreenshotPlaceholder label={heroScreenshotLabel} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Yatay Ürün Sekmeleri (Non-Sticky) */}
      <ProductSubTabs activeSlug={slug} onNavigate={onNavigate} />

      {/* 2B. Opsiyonel Etkileşimli Alan (Sunucu / Özel Marka Oluşturucu — Beyaz) */}
      {interactiveSection && (
        <section id="hizli-kurulum" className="ds-band-white">
          <div className="ds-container">{interactiveSection}</div>
        </section>
      )}

      {/* 3. ÖZELLİKLER ZİGZAG */}
      <section className={featuresBandClass}>
        <div
          className="ds-container"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-72)' }}
        >
          {features.map((feat, idx) => {
            const reverseDesktop = idx % 2 === 1;
            return (
              <Reveal key={feat.title}>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className={`lg:col-span-5 ${reverseDesktop ? 'lg:order-2' : ''}`}>
                    {feat.eyebrow && <Eyebrow>{feat.eyebrow}</Eyebrow>}
                    <h2 className="ds-marketing-h2">{feat.title}</h2>
                    <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                      {feat.description}
                    </p>
                    {feat.bullets && feat.bullets.length > 0 && (
                      <ul
                        style={{
                          listStyle: 'none',
                          padding: 0,
                          margin: 'var(--space-16) 0 0 0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        {feat.bullets.map((b) => (
                          <li
                            key={b}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}
                          >
                            <Check
                              size={16}
                              strokeWidth={2}
                              style={{ color: 'var(--success)', flexShrink: 0 }}
                              aria-hidden="true"
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className={`lg:col-span-7 ${reverseDesktop ? 'lg:order-1' : ''}`}>
                    {feat.screenshotSrc ? (
                      <ScreenshotFrame
                        barTitle={feat.screenshotBarTitle}
                        src={feat.screenshotSrc}
                        srcSet={feat.screenshotSrcSet}
                        mobileSrc={feat.mobileScreenshotSrc}
                        mobileSrcSet={feat.mobileScreenshotSrcSet}
                        alt={feat.screenshotAlt || feat.screenshotLabel}
                        caption={feat.caption}
                      />
                    ) : (
                      <ScreenshotPlaceholder label={feat.screenshotLabel} caption={feat.caption} />
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 4. BU ÜRÜN KİMİN İÇİN? (Tek Koyu #0F172A Bant) */}
      <section className="ds-band-dark">
        <div className="ds-container">
          <Reveal>
            <div className="ds-prose" style={{ marginBottom: 'var(--space-32)' }}>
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
                    gap: '10px',
                  }}
                >
                  <Icon size={22} strokeWidth={1.75} style={{ color: '#60a5fa' }} aria-hidden="true" />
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
            <div className="ds-prose" style={{ marginBottom: 'var(--space-24)' }}>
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
            <div style={{ maxWidth: '820px' }}>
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
              <p className="ds-muted" style={{ marginTop: '10px' }}>
                {ctaDescription}
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-16)' }}>
              <Button variant="inverse" mobileFullWidth onClick={() => onNavigate('/downloads')}>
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
