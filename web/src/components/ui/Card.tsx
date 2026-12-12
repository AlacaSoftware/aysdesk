import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ChevronDown } from 'lucide-react';
import { InlineLink } from './Button';

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <p className={`ds-eyebrow ${className}`.trim()}>{children}</p>;

export interface BadgeProps {
  children: React.ReactNode;
  status?: 'neutral' | 'online' | 'danger';
  tone?: 'neutral' | 'accent';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  status = 'neutral',
  tone = 'neutral',
  className = '',
}) => (
  <span className={`ds-badge ${tone === 'accent' ? 'ds-badge-accent' : ''} ${className}`.trim()}>
    {status === 'online' && <span className="ds-status-dot" aria-hidden="true" />}
    {status === 'danger' && <span className="ds-status-dot ds-status-dot-danger" aria-hidden="true" />}
    <span>{children}</span>
  </span>
);

export interface CardProps {
  icon?: LucideIcon;
  iconMuted?: boolean;
  badge?: React.ReactNode;
  title: string;
  description: string;
  linkLabel?: string;
  linkHref?: string;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  featured?: boolean;
  interactive?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  icon: Icon,
  iconMuted = false,
  badge,
  title,
  description,
  linkLabel,
  linkHref = '#',
  onLinkClick,
  featured = false,
  interactive = false,
  className = '',
  children,
}) => {
  return (
    <article
      className={`ds-card ${featured ? 'ds-card-featured' : ''} ${interactive ? 'ds-card-interactive' : ''} ${className}`.trim()}
    >
      {(Icon || badge) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          {Icon && (
            <Icon
              size={20}
              strokeWidth={1.75}
              className={iconMuted ? 'ds-card-icon ds-card-icon-muted' : 'ds-card-icon'}
              aria-hidden="true"
            />
          )}
          {badge && <div>{badge}</div>}
        </div>
      )}
      <h3 className="ds-h3">{title}</h3>
      <p className="ds-muted">{description}</p>
      {children}
      {linkLabel && (
        <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
          <InlineLink href={linkHref} onClick={onLinkClick} compact>
            {linkLabel}
          </InlineLink>
        </div>
      )}
    </article>
  );
};

export interface ScreenshotPlaceholderProps {
  label: string;
  sublabel?: string;
  caption?: string;
  className?: string;
}

export const ScreenshotPlaceholder: React.FC<ScreenshotPlaceholderProps> = ({
  label,
  sublabel = '16:10 kullanım bağlamı görseli alanı',
  caption,
  className = '',
}) => (
  <figure style={{ margin: 0 }} className={className}>
    <div
      role="img"
      aria-label={label}
      style={{
        aspectRatio: '16 / 10',
        backgroundColor: 'var(--bg-alt)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-frame)',
        boxShadow: 'var(--shadow-screenshot)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-24)',
        textAlign: 'center',
        gap: 'var(--space-8)',
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--text)',
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: '14px',
          color: 'var(--text-muted)',
        }}
      >
        {sublabel}
      </span>
    </div>
    {caption && (
      <figcaption
        style={{
          marginTop: 'var(--space-8)',
          fontSize: '14px',
          color: 'var(--text-muted)',
        }}
      >
        {caption}
      </figcaption>
    )}
  </figure>
);

export interface ScreenshotFrameProps {
  src: string;
  srcSet?: string;
  mobileSrc?: string;
  mobileSrcSet?: string;
  alt: string;
  caption?: string;
  barTitle?: string;
  priority?: boolean;
  className?: string;
}

export const ScreenshotFrame: React.FC<ScreenshotFrameProps> = ({
  src,
  srcSet,
  mobileSrc,
  mobileSrcSet,
  alt,
  caption,
  barTitle,
  priority = false,
  className = '',
}) => (
  <figure style={{ margin: 0 }} className={className}>
    <div className="ds-window-frame">
      <div className="ds-window-bar" aria-hidden="true">
        <div className="ds-window-dots">
          <span className="ds-window-dot" />
          <span className="ds-window-dot" />
          <span className="ds-window-dot" />
        </div>
        {barTitle && <span className="ds-window-title">{barTitle}</span>}
      </div>
      <div
        style={{
          aspectRatio: '16 / 10',
          width: '100%',
          backgroundColor: 'var(--bg-alt)',
          overflow: 'hidden',
        }}
      >
        <picture style={{ display: 'block', width: '100%', height: '100%' }}>
          {(mobileSrc || mobileSrcSet) && (
            <source media="(max-width: 767px)" srcSet={mobileSrcSet || mobileSrc} />
          )}
          <img
            src={src}
            srcSet={srcSet}
            sizes="(max-width: 767px) 100vw, (max-width: 1200px) 58vw, 700px"
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
              display: 'block',
            }}
          />
        </picture>
      </div>
    </div>
    {caption && (
      <figcaption
        style={{
          marginTop: 'var(--space-12)',
          fontSize: '14px',
          lineHeight: 1.5,
          color: 'var(--text-muted)',
        }}
      >
        {caption}
      </figcaption>
    )}
  </figure>
);

export const Reveal: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`ds-reveal ${visible ? 'ds-reveal-visible' : ''} ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export interface DeviceCompositionProps {
  laptopSrc: string;
  laptopSrcSet?: string;
  laptopAlt: string;
  phoneSrc: string;
  phoneSrcSet?: string;
  phoneAlt: string;
  monitorSrc: string;
  monitorSrcSet?: string;
  monitorAlt: string;
}

export const DeviceComposition: React.FC<DeviceCompositionProps> = ({
  laptopSrc,
  laptopSrcSet,
  laptopAlt,
  phoneSrc,
  phoneSrcSet,
  phoneAlt,
  monitorSrc,
  monitorSrcSet,
  monitorAlt,
}) => (
  <div className="ds-compose-stage ds-hero-compose">
    {/* Arka monitör / tablet çerçevesi */}
    <div className="ds-device-monitor" aria-hidden="true">
      <div
        style={{
          borderRadius: '10px',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          aspectRatio: '16 / 10',
        }}
      >
        <img
          src={monitorSrc}
          srcSet={monitorSrcSet}
          alt={monitorAlt}
          loading="eager"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top left', display: 'block' }}
        />
      </div>
    </div>

    {/* Orta dizüstü çerçevesi */}
    <div className="ds-device-laptop">
      <div className="ds-device-laptop-screen">
        <img
          src={laptopSrc}
          srcSet={laptopSrcSet}
          alt={laptopAlt}
          loading="eager"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
        />
      </div>
      <div className="ds-device-laptop-base" aria-hidden="true" />
    </div>

    {/* Ön telefon çerçevesi */}
    <div className="ds-device-phone">
      <div className="ds-device-phone-notch" aria-hidden="true" />
      <div className="ds-device-phone-screen">
        <img
          src={phoneSrc}
          srcSet={phoneSrcSet}
          alt={phoneAlt}
          loading="eager"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
        />
      </div>
    </div>
  </div>
);

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FaqAccordion: React.FC<{ items: FaqEntry[]; idPrefix?: string }> = ({
  items,
  idPrefix = 'faq',
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div style={{ borderTop: '1px solid var(--border)' }}>
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        const panelId = `${idPrefix}-panel-${idx}`;
        const triggerId = `${idPrefix}-trigger-${idx}`;
        return (
          <div key={item.question} className="ds-accordion-item">
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="ds-accordion-trigger"
            >
              <span>{item.question}</span>
              <ChevronDown
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                style={{
                  flexShrink: 0,
                  color: 'var(--text-muted)',
                  transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform var(--transition-fast)',
                }}
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                style={{ paddingBottom: 'var(--space-16)' }}
              >
                <p className="ds-body" style={{ color: 'var(--text-muted)', maxWidth: '720px' }}>
                  {item.answer}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
