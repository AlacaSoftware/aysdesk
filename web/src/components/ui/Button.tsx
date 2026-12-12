import React from 'react';
import { ArrowRight } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'inverse' | 'inverse-outline';

interface CommonButtonProps {
  variant?: ButtonVariant;
  size?: 'md' | 'lg';
  mobileFullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'ds-btn-primary',
  secondary: 'ds-btn-secondary',
  inverse: 'ds-btn-inverse',
  'inverse-outline': 'ds-btn-inverse-outline',
};

export type ButtonProps = CommonButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  mobileFullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const variantClass = VARIANT_CLASSES[variant];
  const sizeClass = size === 'lg' ? 'ds-btn-lg' : '';
  const mobileClass = mobileFullWidth ? 'ds-btn-mobile-full' : '';
  return (
    <button
      type={type}
      className={`ds-btn ${variantClass} ${sizeClass} ${mobileClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
};

export type ButtonLinkProps = CommonButtonProps & React.AnchorHTMLAttributes<HTMLAnchorElement>;

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  variant = 'primary',
  size = 'md',
  mobileFullWidth = false,
  className = '',
  children,
  ...rest
}) => {
  const variantClass = VARIANT_CLASSES[variant];
  const sizeClass = size === 'lg' ? 'ds-btn-lg' : '';
  const mobileClass = mobileFullWidth ? 'ds-btn-mobile-full' : '';
  return (
    <a className={`ds-btn ${variantClass} ${sizeClass} ${mobileClass} ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
};

export interface InlineLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  compact?: boolean;
  showArrow?: boolean;
  inverse?: boolean;
  children: React.ReactNode;
}

export const InlineLink: React.FC<InlineLinkProps> = ({
  compact = false,
  showArrow = true,
  inverse = false,
  className = '',
  children,
  onClick,
  href = '#',
  ...rest
}) => {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`ds-link ${compact ? 'ds-link-compact' : ''} ${inverse ? 'ds-link-inverse' : ''} ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
      {showArrow && <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />}
    </a>
  );
};
