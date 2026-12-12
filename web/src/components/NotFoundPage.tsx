import React from 'react';
import { Button, InlineLink } from './ui';

interface NotFoundPageProps {
  pathname?: string;
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ pathname, onNavigate }) => {
  return (
    <section className="ds-section" style={{ paddingTop: 'var(--space-72)', paddingBottom: 'var(--space-80)' }}>
      <div className="ds-container">
        <div style={{ maxWidth: '580px' }}>
          <p className="ds-muted" style={{ fontWeight: 600, color: 'var(--accent)', marginBottom: '8px' }}>
            Hata 404
          </p>
          <h1 className="ds-h1">Aradığınız sayfa bulunamadı</h1>
          <p className="ds-body" style={{ marginTop: 'var(--space-16)', color: 'var(--text-muted)' }}>
            {pathname
              ? `"${pathname}" adresi mevcut değil veya taşınmış olabilir.`
              : 'İstenen adres mevcut değil veya taşınmış olabilir.'}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 'var(--space-16)',
              marginTop: 'var(--space-32)',
            }}
          >
            <Button variant="primary" onClick={() => onNavigate('/')}>
              Ana sayfaya dön
            </Button>
            <InlineLink
              href="/products"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/products');
              }}
            >
              Ürünleri incele
            </InlineLink>
            <InlineLink
              href="/downloads"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/downloads');
              }}
            >
              İndirmeler
            </InlineLink>
          </div>
        </div>
      </div>
    </section>
  );
};
