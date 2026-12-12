import React from 'react';
import { Check } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Eyebrow,
  InlineLink,
  ScreenshotFrame,
  ScreenshotPlaceholder,
} from './ui';

export interface ProductFeatureBlock {
  title: string;
  description: string;
  screenshotLabel: string;
  screenshotSrc?: string;
  screenshotAlt?: string;
}

export interface ProductPageTemplateProps {
  eyebrow: string;
  title: string;
  description: string;
  checklist: string[];
  primaryDownloadHref: string;
  primaryDownloadFilename: string;
  downloadUnavailable?: boolean;
  secondaryButton?: { label: string; onClick: () => void };
  secondaryLink?: { label: string; href: string; onClick: () => void };
  metaLine: string;
  heroScreenshotLabel: string;
  heroScreenshotSrc?: string;
  heroScreenshotAlt?: string;
  features: ProductFeatureBlock[];
}

export const ProductDetailTemplate: React.FC<ProductPageTemplateProps> = ({
  eyebrow,
  title,
  description,
  checklist,
  primaryDownloadHref,
  primaryDownloadFilename,
  downloadUnavailable = false,
  secondaryButton,
  secondaryLink,
  metaLine,
  heroScreenshotLabel,
  heroScreenshotSrc,
  heroScreenshotAlt,
  features,
}) => {
  return (
    <div>
      {/* Hero */}
      <section className="ds-section">
        <div className="ds-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="ds-prose">
              <Eyebrow>{eyebrow}</Eyebrow>
              <h1 className="ds-h1">{title}</h1>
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
                {downloadUnavailable ? (
                  <Badge>Sürüm hazırlanıyor</Badge>
                ) : (
                  <ButtonLink
                    href={primaryDownloadHref}
                    download={primaryDownloadFilename}
                    variant="primary"
                    mobileFullWidth
                  >
                    İndir
                  </ButtonLink>
                )}

                {secondaryButton && (
                  <Button variant="secondary" mobileFullWidth onClick={secondaryButton.onClick}>
                    {secondaryButton.label}
                  </Button>
                )}

                {secondaryLink && (
                  <InlineLink
                    href={secondaryLink.href}
                    onClick={(e) => {
                      e.preventDefault();
                      secondaryLink.onClick();
                    }}
                  >
                    {secondaryLink.label}
                  </InlineLink>
                )}
              </div>

              <p className="ds-muted" style={{ marginTop: 'var(--space-16)' }}>
                {metaLine}
              </p>
            </div>

            {heroScreenshotSrc ? (
              <ScreenshotFrame
                src={heroScreenshotSrc}
                alt={heroScreenshotAlt || heroScreenshotLabel}
              />
            ) : (
              <ScreenshotPlaceholder label={heroScreenshotLabel} />
            )}
          </div>
        </div>
      </section>

      {/* Özellikler (Zigzag) */}
      <section className="ds-section">
        <div
          className="ds-container"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-72)' }}
        >
          {features.map((feat, idx) => {
            const reverseDesktop = idx % 2 === 1;
            return (
              <div
                key={feat.title}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
              >
                <div className={`ds-prose ${reverseDesktop ? 'lg:order-2' : ''}`}>
                  <h2 className="ds-h3">{feat.title}</h2>
                  <p className="ds-body" style={{ marginTop: 'var(--space-12)' }}>
                    {feat.description}
                  </p>
                </div>
                <div className={reverseDesktop ? 'lg:order-1' : ''}>
                  {feat.screenshotSrc ? (
                    <ScreenshotFrame
                      src={feat.screenshotSrc}
                      alt={feat.screenshotAlt || feat.screenshotLabel}
                    />
                  ) : (
                    <ScreenshotPlaceholder label={feat.screenshotLabel} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
