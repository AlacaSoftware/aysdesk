import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  ALL_FAQS,
  FAQ_CATEGORIES,
  type FaqCategory,
} from '../data/faqData';
import { FaqAccordion, InlineLink } from './ui';

interface FaqPageProps {
  onNavigate: (path: string) => void;
}

type CategoryFilter = 'Tümü' | FaqCategory;

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Tümü');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return ALL_FAQS.filter((item) => {
      if (activeCategory !== 'Tümü' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.question.toLocaleLowerCase('tr-TR').includes(q) ||
        item.answer.toLocaleLowerCase('tr-TR').includes(q) ||
        item.category.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [query, activeCategory]);

  // FAQPage JSON-LD yalnızca sayfada şu an görünen soruları içerir
  useEffect(() => {
    const scriptId = 'aysdesk-faq-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (filteredFaqs.length === 0) {
      scriptEl?.remove();
      return;
    }
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const payload = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: filteredFaqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };
    scriptEl.textContent = JSON.stringify(payload);
    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [filteredFaqs]);

  const categories: CategoryFilter[] = ['Tümü', ...FAQ_CATEGORIES];

  return (
    <section className="ds-section" style={{ paddingTop: 'var(--space-48)', paddingBottom: 'var(--space-80)' }}>
      <div className="ds-container">
        <div style={{ maxWidth: '860px' }}>
          <h1 className="ds-h1">Sık sorulan sorular</h1>
          <p className="ds-body" style={{ marginTop: 'var(--space-16)', color: 'var(--text-muted)' }}>
            AysDesk kurulumu, bağlantı güvenliği, kendi sunucunuzda barındırma ve kurumsal destek
            süreçleri hakkında doğrulanmış teknik yanıtlar.
          </p>

          {/* İstemci tarafı arama */}
          <div style={{ marginTop: 'var(--space-32)', position: 'relative', maxWidth: '520px' }}>
            <label htmlFor="faq-search-input" className="ds-label" style={{ display: 'block', marginBottom: '6px' }}>
              Sorularda ara
            </label>
            <div style={{ position: 'relative' }}>
              <Search
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="faq-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Örn: kilit ekranı, 8787, şifreleme, özel marka..."
                className="ds-input"
                style={{ paddingLeft: '42px', width: '100%' }}
              />
            </div>
          </div>

          {/* Kategori filtresi */}
          <div
            role="group"
            aria-label="Soru kategorileri"
            style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              scrollbarWidth: 'none',
              marginTop: 'var(--space-24)',
              paddingBottom: '4px',
            }}
          >
            {categories.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveCategory(cat)}
                  className="ds-btn ds-btn-secondary"
                  style={{
                    height: '40px',
                    padding: '0 18px',
                    fontSize: '14px',
                    backgroundColor: selected ? 'var(--bg-tint)' : undefined,
                    borderColor: selected ? 'var(--accent)' : undefined,
                    color: selected ? 'var(--accent)' : undefined,
                    fontWeight: selected ? 600 : 500,
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Akordeon listesi */}
          <div style={{ marginTop: 'var(--space-32)' }}>
            {filteredFaqs.length > 0 ? (
              <FaqAccordion
                items={filteredFaqs.map((f) => ({ question: f.question, answer: f.answer }))}
                idPrefix="faq-page"
              />
            ) : (
              <div
                style={{
                  padding: 'var(--space-24)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-card)',
                  backgroundColor: 'var(--bg-alt)',
                }}
              >
                <p className="ds-body" style={{ fontWeight: 500 }}>
                  Aramanızla eşleşen bir soru bulunamadı.
                </p>
                <p className="ds-muted" style={{ marginTop: '6px' }}>
                  Farklı anahtar kelimeler deneyebilir veya tüm kategorileri görüntüleyebilirsiniz.
                </p>
              </div>
            )}
          </div>

          {/* Alt nötr iletişim satırı */}
          <div
            style={{
              marginTop: 'var(--space-48)',
              paddingTop: 'var(--space-24)',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-16)',
            }}
          >
            <p className="ds-body" style={{ color: 'var(--text-muted)' }}>
              Cevabı bulamadınız mı?
            </p>
            <InlineLink
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
            >
              İletişim
            </InlineLink>
          </div>
        </div>
      </div>
    </section>
  );
};
