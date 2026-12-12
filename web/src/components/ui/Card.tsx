import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { InlineLink } from './Button';

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <p className={`ds-eyebrow ${className}`.trim()}>{children}</p>;

export interface BadgeProps {
  children: React.ReactNode;
  status?: 'neutral' | 'online' | 'danger';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  status = 'neutral',
  className = '',
}) => (
  <span className={`ds-badge ${className}`.trim()}>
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
  className?: string;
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
  className = '',
}) => {
  return (
    <article className={`ds-card ${className}`.trim()}>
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
  caption?: string;
  className?: string;
}

export const ScreenshotPlaceholder: React.FC<ScreenshotPlaceholderProps> = ({
  label,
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
        borderRadius: 'var(--radius)',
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
        Gerçek ekran görüntüsü alanı (16:10)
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
  alt: string;
  caption?: string;
}

export const ScreenshotFrame: React.FC<ScreenshotFrameProps> = ({ src, alt, caption }) => (
  <figure style={{ margin: 0 }}>
    <div
      style={{
        aspectRatio: '16 / 10',
        width: '100%',
        backgroundColor: 'var(--bg-alt)',
        border: 'var(--border-width) solid var(--border)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
      }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'top center',
          display: 'block',
        }}
      />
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
