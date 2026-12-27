import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { CATEGORY_LABELS, parseVariants, type Language, type Product } from '../types';
import { formatCurrency } from '../utils/hciMath';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Language;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  lang,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const isAr = lang === 'ar';
  const variants = product ? parseVariants(product.variantOptions) : [];
  const [selectedVariant, setSelectedVariant] = useState(variants[0] ?? 'Standard');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      const opts = parseVariants(product.variantOptions);
      setSelectedVariant(opts[0] ?? 'Standard');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const categoryLabel = CATEGORY_LABELS[product.category]?.[lang] ?? product.category;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid w-full max-w-4xl grid-cols-1 md:grid-cols-2 overflow-hidden rounded-xl border border-[#E3E3DC] bg-white shadow-xl max-h-[90vh]">
        <button
          type="button"
          onClick={onClose}
          aria-label={isAr ? 'إغلاق تفاصيل المنتج' : 'Close product details'}
          className="absolute top-4 end-4 z-10 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E3E3DC] bg-white/95 text-[#141413] hover:bg-[#F1F1EC]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[4/3] md:aspect-auto md:h-full w-full bg-[#F1F1EC] overflow-hidden">
          <img
            src={product.imageUrl}
            alt={isAr ? product.nameAr : product.nameEn}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-6 overflow-y-auto p-6 md:p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#5F5F59]">
              <span>{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {isAr
                  ? `متوفر بالمخزون: ${product.stock}`
                  : `${product.stock} available`}
              </span>
            </div>

            <h2
              id="pdp-title"
              className="text-2xl font-bold tracking-tight text-[#141413]"
            >
              {isAr ? product.nameAr : product.nameEn}
            </h2>

            <p className="text-2xl font-semibold text-[#141413] tabular-nums">
              {formatCurrency(product.priceCents, lang)}
            </p>

            <p className="text-sm leading-relaxed text-[#5F5F59]">
              {isAr ? product.descriptionAr : product.descriptionEn}
            </p>

            <dl className="grid grid-cols-1 gap-2 border-y border-[#E3E3DC] py-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5F5F59]">{isAr ? 'الأبعاد' : 'Dimensions'}</dt>
                <dd className="font-medium text-[#141413] tabular-nums" dir="ltr">
                  {product.dimensions}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5F5F59]">{isAr ? 'الخامة' : 'Material'}</dt>
                <dd className="font-medium text-[#141413]">
                  {isAr ? product.materialAr : product.materialEn}
                </dd>
              </div>
            </dl>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-[#141413]">
                {isAr ? 'اختر التشطيب / اللون' : 'Select Finish'}
              </span>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const active = variant === selectedVariant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 min-h-[40px] ${
                        active
                          ? 'border-[#1F4E3D] bg-[#1F4E3D] text-white'
                          : 'border-[#E3E3DC] bg-white text-[#141413] hover:bg-[#F1F1EC]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <div className="flex items-center justify-between rounded-lg border border-[#E3E3DC] bg-[#F8F8F6] px-2 min-h-[44px]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#141413] hover:bg-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#141413] hover:bg-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedVariant, quantity);
                onClose();
              }}
              className="flex-1 cursor-pointer rounded-lg bg-[#1F4E3D] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#163A2D] min-h-[44px] whitespace-nowrap"
            >
              {isAr
                ? `أضف للسلة — ${formatCurrency(product.priceCents * quantity, lang)}`
                : `Add to Bag — ${formatCurrency(product.priceCents * quantity, lang)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
