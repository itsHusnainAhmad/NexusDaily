export interface Article {
  id: string;
  slug: string;
  title: string;
  title?: string;
  body: string;
  body?: string;
  summary?: string;
  summary?: string;
  category: Category;
  author_name: string;
  image_url?: string;
  image_alt?: string;
  image_alt?: string;
  status: 'draft' | 'published' | 'archived';
  is_ai_draft: boolean;
  is_featured: boolean;
  is_breaking?: boolean;
  is_latest?: boolean;
  source_url?: string;
  source_name?: string;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export type Category = string;

export const CATEGORY_LABELS_UR: Record<string, string> = {
  politics: 'Politics',
  sports: 'Sports',
  business: 'Business',
  entertainment: 'Entertainment',
  health: 'Health',
  technology: 'Technology',
  world: 'World',
  general: 'General',
};

export const CATEGORY_LABELS_EN: Record<string, string> = {
  politics: 'Politics',
  sports: 'Sports',
  business: 'Business',
  entertainment: 'Entertainment',
  health: 'Health',
  technology: 'Technology',
  world: 'World',
  general: 'General',
};

export interface AkhbarEdition {
  id: string;
  edition_date: string;
  city: string;
  title?: string;
  is_published: boolean;
  created_at: string;
  pages?: AkhbarPage[];
}

export interface AkhbarPage {
  id: string;
  edition_id: string;
  page_number: number;
  image_url: string;
  pdf_url?: string;
}

export interface Subscriber {
  id: string;
  name: string;
  phone: string;
  email?: string;
  cnic?: string;
  city?: string;
  topics: string[];
  is_active: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'super_admin' | 'editor';
  created_at: string;
}

export interface CategoryItem {
  id: string;
  slug: string;
  label: string;
  color: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  parent_id?: string;
  parent?: CategoryItem;
}

export interface Ad {
  id: string;
  slot: 'top_leaderboard' | 'mid_leaderboard' | 'bottom_leaderboard' | 'skyscraper' | 'square';
  image_url: string;
  link_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
