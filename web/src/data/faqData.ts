import rawFaqs from './faqData.json';

export type FaqCategory =
  | 'Genel'
  | 'Kurulum'
  | 'Güvenlik'
  | 'Sunucu'
  | 'Lisans ve Destek';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  featured?: boolean;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Genel',
  'Kurulum',
  'Güvenlik',
  'Sunucu',
  'Lisans ve Destek',
];

// TODO: Ticari lisans kapsamı, SLA süreleri ve resmi destek e-posta adresi kesinleştiğinde
// "Lisans ve Destek" kategorisindeki yanıtlar güncellenecektir.
export const ALL_FAQS: FaqItem[] = rawFaqs as FaqItem[];

export const FEATURED_HOME_FAQS = ALL_FAQS.filter((item) => item.featured);
