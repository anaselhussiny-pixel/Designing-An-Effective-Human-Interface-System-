export type Language = 'ar' | 'en';

export type ViewSection =
  | 'store'
  | 'methodology'
  | 'usability'
  | 'database'
  | 'downloads';

export interface Product {
  id: number;
  slug: string;
  category: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  dimensions: string;
  materialEn: string;
  materialAr: string;
  priceCents: number;
  imageUrl: string;
  stock: number;
  variantOptions: string;
  availabilityTag: string | null;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface UsabilityTask {
  id: number;
  code: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  targetTimeSec: number;
  ucdPrinciple: string;
}

export interface MetricsSummary {
  productsCount: number;
  tasksCount: number;
  ordersCount: number;
  sessionsCount: number;
  avgCompletionTimeSec: number;
  avgErrorCount: number;
  feedbackCount: number;
  avgSusScore: number;
  dimensions: {
    learnability: number;
    efficiency: number;
    memorability: number;
    errorPrevention: number;
    satisfaction: number;
  };
}

export interface SavedOrder {
  id: number;
  orderNumber: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  status: string;
  createdAt: string | null;
}

export interface SavedSession {
  id: number;
  taskCode: string;
  taskTitleEn: string;
  taskTitleAr: string;
  targetTimeSec: number;
  completionTimeSec: number;
  errorCount: number;
  completed: boolean;
  notes: string | null;
  createdAt: string | null;
}

export interface SavedFeedback {
  id: number;
  learnabilityScore: number;
  efficiencyScore: number;
  memorabilityScore: number;
  errorPreventionScore: number;
  satisfactionScore: number;
  susScore: number;
  comment: string | null;
  createdAt: string | null;
}

export interface UserHistory {
  orders: SavedOrder[];
  sessions: SavedSession[];
  feedback: SavedFeedback[];
}

export function parseVariants(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is string => typeof v === 'string');
    }
    return ['Standard'];
  } catch {
    return ['Standard'];
  }
}

export const CATEGORY_LABELS: Record<string, { ar: string; en: string }> = {
  all: { ar: 'الكل', en: 'All' },
  lighting: { ar: 'إضاءة', en: 'Lighting' },
  objects: { ar: 'تحف خزفية', en: 'Objects' },
  stationery: { ar: 'قرطاسية', en: 'Stationery' },
  audio: { ar: 'صوتيات', en: 'Audio' },
  workspace: { ar: 'مكتب', en: 'Workspace' },
  tableware: { ar: 'أوانٍ', en: 'Tableware' },
};
