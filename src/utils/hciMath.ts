export const FREE_SHIPPING_THRESHOLD_CENTS = 20000; // $200.00
export const STANDARD_SHIPPING_CENTS = 1200; // $12.00

export interface CartItemInput {
  unitPriceCents: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  qualifiesForFreeShipping: boolean;
  amountToFreeShippingCents: number;
  freeShippingProgressPercent: number;
}

export function calculateCartTotals(items: CartItemInput[]): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    itemCount += qty;
    subtotalCents += Math.max(0, Math.round(item.unitPriceCents)) * qty;
  }

  const qualifiesForFreeShipping = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS;
  const shippingCents = subtotalCents === 0 || qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_CENTS;
  const totalCents = subtotalCents + shippingCents;
  const amountToFreeShippingCents = qualifiesForFreeShipping
    ? 0
    : Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents);
  const freeShippingProgressPercent = Math.min(
    100,
    Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100),
  );

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    totalCents,
    qualifiesForFreeShipping,
    amountToFreeShippingCents,
    freeShippingProgressPercent,
  };
}

export function formatCurrency(cents: number, _lang: 'ar' | 'en' = 'en'): string {
  const amount = cents / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export interface CheckoutFormInput {
  customerName: string;
  customerPhone: string;
  shippingAddress: string;
  postalCode: string;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormInput, string>>;
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  lang: 'ar' | 'en' = 'ar',
): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormInput, string>> = {};
  const isAr = lang === 'ar';

  if (input.customerName.trim().length < 3) {
    errors.customerName = isAr
      ? 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).'
      : 'Please enter your full name (at least 3 characters).';
  }

  const phoneDigits = input.customerPhone.replace(/[^\d+]/g, '');
  if (phoneDigits.replace(/\D/g, '').length < 8) {
    errors.customerPhone = isAr
      ? 'يرجى إدخال رقم هاتف صحيح مكون من 8 أرقام على الأقل.'
      : 'Please enter a valid phone number (at least 8 digits).';
  }

  if (input.shippingAddress.trim().length < 8) {
    errors.shippingAddress = isAr
      ? 'يرجى إدخال عنوان التوصيل بالتفصيل (الشارع، المبنى، المدينة).'
      : 'Please provide a complete shipping address (street, building, city).';
  }

  const postal = input.postalCode.trim();
  if (!/^[A-Za-z0-9\s-]{3,12}$/.test(postal)) {
    errors.postalCode = isAr
      ? 'يرجى إدخال رمز بريدي صحيح (3 إلى 12 خانة).'
      : 'Please enter a valid postal code (3–12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface UxMetricsInput {
  learnability: number; // 1–5
  efficiency: number; // 1–5
  memorability: number; // 1–5
  errorPrevention: number; // 1–5
  satisfaction: number; // 1–5
}

export interface SusResult {
  score: number; // 0–100
  grade: 'Excellent' | 'Good' | 'Acceptable' | 'Needs Refinement';
  gradeAr: string;
}

function clampLikert(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(5, Math.max(1, Math.round(value)));
}

/**
 * Computes a normalized 0–100 System Usability Scale (SUS) approximation
 * directly from the 5 Nielsen / UCD dimensions scored 1–5.
 */
export function calculateSusScore(input: UxMetricsInput): SusResult {
  const sum =
    clampLikert(input.learnability) - 1 +
    (clampLikert(input.efficiency) - 1) +
    (clampLikert(input.memorability) - 1) +
    (clampLikert(input.errorPrevention) - 1) +
    (clampLikert(input.satisfaction) - 1);

  // Max adjusted sum is 20 (5 * 4); multiply by 5 to map cleanly to 0–100
  const score = Math.round(sum * 5);

  if (score >= 85) {
    return { score, grade: 'Excellent', gradeAr: 'ممتاز' };
  }
  if (score >= 70) {
    return { score, grade: 'Good', gradeAr: 'جيد جداً' };
  }
  if (score >= 55) {
    return { score, grade: 'Acceptable', gradeAr: 'مقبول' };
  }
  return { score, grade: 'Needs Refinement', gradeAr: 'يحتاج تحسين' };
}

export function evaluateTaskPerformance(
  completionTimeSec: number,
  targetTimeSec: number,
  errorCount: number,
): {
  withinTarget: boolean;
  timeRatio: number;
  errorFree: boolean;
  ratingEn: string;
  ratingAr: string;
} {
  const safeTarget = Math.max(1, targetTimeSec);
  const safeTime = Math.max(1, completionTimeSec);
  const safeErrors = Math.max(0, errorCount);
  const withinTarget = safeTime <= safeTarget;
  const errorFree = safeErrors === 0;
  const timeRatio = Number((safeTime / safeTarget).toFixed(2));

  if (withinTarget && errorFree) {
    return {
      withinTarget,
      timeRatio,
      errorFree,
      ratingEn: 'Optimal — fast and error-free',
      ratingAr: 'مثالي — سريع وخالٍ من الأخطاء',
    };
  }
  if (withinTarget || errorFree) {
    return {
      withinTarget,
      timeRatio,
      errorFree,
      ratingEn: 'Satisfactory — minor refinement opportunity',
      ratingAr: 'مرضٍ — فرصة بسيطة للتحسين',
    };
  }
  return {
    withinTarget,
    timeRatio,
    errorFree,
    ratingEn: 'Needs refinement — review task affordances',
    ratingAr: 'يحتاج مراجعة — بسّط خطوات المهمة',
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
