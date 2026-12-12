import React from 'react';
import { ArrowRight } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary';

interface CommonButtonProps {
  variant?: ButtonVariant;
  mobileFullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

export type ButtonProps = CommonButtonProps & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  mobileFullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) => {
  const variantClass = variant === 'primary' ? 'ds-btn-primary' : 'ds-btn-secondary';
  const mobileClass = mobileFullWidth ? 'ds-btn-mobile-full' : '';
  return (
    <button
      type={type}
      className={`ds-btn ${variantClass} ${mobileClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
};

export type ButtonLinkProps = CommonButtonProps & React.AnchorHTMLAttributes<HTMLAnchorElement>;

export const ButtonLink: React.FC<ButtonLinkProps> = ({
  variant = 'primary',
  mobileFullWidth = false,
  className = '',
  children,
  ...rest
}) => {
  const variantClass = variant === 'primary' ? 'ds-btn-primary' : 'ds-btn-secondary';
  const mobileClass = mobileFullWidth ? 'ds-btn-mobile-full' : '';
  return (
    <a className={`ds-btn ${variantClass} ${mobileClass} ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
};

export interface InlineLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  compact?: boolean;
  showArrow?: boolean;
  children: React.ReactNode;
}

export const InlineLink: React.FC<InlineLinkProps> = ({
  compact = false,
  showArrow = true,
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
      className={`ds-link ${compact ? 'ds-link-compact' : ''} ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
      {showArrow && <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />}
    </a>
  );
};
