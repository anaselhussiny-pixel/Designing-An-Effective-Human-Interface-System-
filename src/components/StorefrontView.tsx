import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, LogIn, LogOut, Search } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  CATEGORY_LABELS,
  parseVariants,
  type Language,
  type Product,
  type ViewSection,
} from '../types';
import { formatCurrency } from '../utils/hciMath';
import { PROPOSAL_META } from '../data/proposalContent';

interface StorefrontViewProps {
  lang: Language;
  products: Product[];
  loading: boolean;
  error: string | null;
  user: User | null;
  onToggleLang: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onRetry: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, variant: string) => void;
  onNavigate: (view: ViewSection) => void;
}

const FILTER_KEYS = ['all', 'lighting', 'audio', 'workspace', 'objects', 'stationery', 'tableware'];

export function StorefrontView({
  lang,
  products,
  loading,
  error,
  user,
  onToggleLang,
  onSignIn,
  onSignOut,
  onRetry,
  onSelectProduct,
  onQuickAdd,
  onNavigate,
}: StorefrontViewProps) {
  const isAr = lang === 'ar';
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        p.descriptionAr.toLowerCase().includes(q)
      );
    });
  }, [products, category, query]);

  const heroImages = useMemo(() => {
    if (products.length >= 3) {
      return [products[0], products[1], products[3] ?? products[2]];
    }
    return products;
  }, [products]);

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="space-y-20 pb-20">
      {/* Section 1: Storefront Hero */}
      <section className="border-b border-[#E3E3DC] bg-white">
        <div className="mx-auto max-w-7xl px-5 md:px-8 pt-6 pb-14 md:pb-20">
          {/* Subtle workspace utility bar inside hero (keeps top header strictly 3 zones) */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5F5F59]">
            <div className="flex flex-wrap items-center gap-2">
              <span>{PROPOSAL_META.supervisor}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{PROPOSAL_META.date}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? PROPOSAL_META.timelineAr : PROPOSAL_META.timelineEn}</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onToggleLang}
                className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#141413] hover:text-[#1F4E3D] whitespace-nowrap"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAr ? 'English' : 'العربية'}</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#5F5F59] hover:text-[#141413] whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{user.displayName?.split(' ')[0] || user.email?.split('@')[0]}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-[#1F4E3D] hover:underline whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? 'تسجيل الدخول بـ Google' : 'Sign in with Google'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#5F5F59]">
                {isAr ? PROPOSAL_META.proposalLabelAr : PROPOSAL_META.proposalLabelEn}
              </p>

              <h1 className="text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.28] tracking-tight text-[#141413]">
                {isAr ? PROPOSAL_META.projectTitleAr : PROPOSAL_META.projectTitleEn}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#5F5F59]">
                {isAr ? (
                  <>
                    نموذج عملي لمتجر إلكتروني تفاعلي يطبق مبادئ تفاعل الإنسان والحاسوب (HCI) ومنهجية UCD، مرتبط بقاعدة بيانات PostgreSQL مع مختبر اختبار استخدام وملفات كود كاملة جاهزة للتنزيل{' '}
                    <span dir="ltr" className="inline-block font-medium text-[#141413]">
                      (HTML, CSS, JavaScript, Java, SQL)
                    </span>
                    .
                  </>
                ) : (
                  'An interactive e-commerce human interface applying HCI usability principles and the 5-phase UCD methodology, backed by PostgreSQL with a built-in usability lab and downloadable HTML, CSS, JavaScript, Java, and SQL deliverables.'
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#featured-collection"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1F4E3D] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#163A2D] min-h-[44px] whitespace-nowrap"
                >
                  <span>{isAr ? 'تصفح المنتجات' : 'Explore Collection'}</span>
                  <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('downloads')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E3E3DC] bg-white px-5 py-3 text-sm font-semibold text-[#141413] transition-colors duration-150 hover:bg-[#F1F1EC] min-h-[44px] whitespace-nowrap"
                >
                  <span>{isAr ? 'تنزيل المشروع والكود' : 'Download Project & Code'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-stretch min-h-[340px]">
              {heroImages[0] ? (
                <div className="col-span-2 sm:col-span-1 row-span-2 overflow-hidden rounded-xl bg-[#F1F1EC]">
                  <img
                    src={heroImages[0].imageUrl}
                    alt={isAr ? heroImages[0].nameAr : heroImages[0].nameEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="col-span-1 row-span-2 rounded-xl bg-[#F1F1EC]" />
              )}
              {heroImages[1] ? (
                <div className="overflow-hidden rounded-xl bg-[#F1F1EC] hidden sm:block">
                  <img
                    src={heroImages[1].imageUrl}
                    alt={isAr ? heroImages[1].nameAr : heroImages[1].nameEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl bg-[#F1F1EC] hidden sm:block" />
              )}
              {heroImages[2] ? (
                <div className="overflow-hidden rounded-xl bg-[#F1F1EC] hidden sm:block">
                  <img
                    src={heroImages[2].imageUrl}
                    alt={isAr ? heroImages[2].nameAr : heroImages[2].nameEn}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl bg-[#F1F1EC] hidden sm:block" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection Grid (3 columns) */}
      <section
        id="featured-collection"
        className="mx-auto max-w-7xl px-5 md:px-8 space-y-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#141413]">
              {isAr ? 'المنتجات المختارة' : 'Featured Collection'}
            </h2>
            <p className="text-sm text-[#5F5F59]">
              {isAr
                ? 'تصميم بطاقات متجانسة بسهولة قراءة وتباين واضح وإضافة فورية للسلة.'
                : 'Uniform aspect ratios, clear typographic hierarchy, and instant cart feedback.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <label className="relative flex items-center">
              <Search
                className="pointer-events-none absolute start-3 h-4 w-4 text-[#5F5F59]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAr ? 'ابحث عن منتج...' : 'Search products...'}
                aria-label={isAr ? 'ابحث عن منتج' : 'Search products'}
                className="w-full sm:w-56 rounded-lg border border-[#E3E3DC] bg-white ps-9 pe-3 py-2 text-sm text-[#141413] placeholder:text-[#8E8E86] min-h-[40px]"
              />
            </label>
          </div>
        </div>

        {/* Interactive Category Segmented Filter Bar */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F1EC] p-1 w-fit max-w-full"
          role="group"
          aria-label={isAr ? 'تصفية حسب التصنيف' : 'Filter by category'}
        >
          {FILTER_KEYS.map((key) => {
            const active = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap min-h-[36px] ${
                  active
                    ? 'bg-white text-[#141413] shadow-sm font-semibold'
                    : 'text-[#5F5F59] hover:text-[#141413]'
                }`}
              >
                {CATEGORY_LABELS[key]?.[lang] ?? key}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-xl border border-[#E3E3DC] bg-white overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#F1F1EC]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-[#F1F1EC] rounded" />
                  <div className="h-5 w-48 bg-[#F1F1EC] rounded" />
                  <div className="h-4 w-16 bg-[#F1F1EC] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#E3E3DC] bg-white p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[#B54533]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="cursor-pointer rounded-lg border border-[#E3E3DC] px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#F1F1EC]"
            >
              {isAr ? 'إعادة المحاولة' : 'Retry'}
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-[#E3E3DC] bg-white p-12 text-center space-y-2">
            <p className="text-base font-semibold text-[#141413]">
              {isAr ? 'لا توجد منتجات مطابقة' : 'No matching products'}
            </p>
            <p className="text-sm text-[#5F5F59]">
              {isAr
                ? 'جرّب تغيير كلمة البحث أو اختيار تصنيف مختلف.'
                : 'Try adjusting your search query or selecting another category.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-2 cursor-pointer text-sm font-semibold text-[#1F4E3D] hover:underline"
            >
              {isAr ? 'عرض جميع المنتجات' : 'Show all products'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => {
              const catLabel = CATEGORY_LABELS[product.category]?.[lang] ?? product.category;
              const defaultVariant = parseVariants(product.variantOptions)[0] ?? 'Standard';
              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E3E3DC] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full cursor-pointer text-start overflow-hidden bg-[#F1F1EC] aspect-[4/3]"
                  >
                    <img
                      src={product.imageUrl}
                      alt={isAr ? product.nameAr : product.nameEn}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#5F5F59]">
                        <span>{catLabel}</span>
                        {product.availabilityTag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{product.availabilityTag}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="cursor-pointer text-start text-base font-semibold text-[#141413] hover:text-[#1F4E3D] transition-colors"
                      >
                        {isAr ? product.nameAr : product.nameEn}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span
                        dir="ltr"
                        className="text-[15px] font-semibold text-[#141413] tabular-nums"
                      >
                        {formatCurrency(product.priceCents, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product, defaultVariant)}
                        className="cursor-pointer rounded-lg border border-[#E3E3DC] bg-[#F8F8F6] px-3.5 py-2 text-xs font-semibold text-[#141413] transition-colors duration-150 hover:bg-[#1F4E3D] hover:border-[#1F4E3D] hover:text-white whitespace-nowrap min-h-[38px]"
                      >
                        {isAr ? 'أضف للسلة' : 'Add to Bag'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Concise Human-Centered Architecture Overview */}
      <section className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-[#E3E3DC] rounded-xl border border-[#E3E3DC] bg-white">
          <div className="p-7 space-y-3">
            <h3 className="text-lg font-semibold text-[#141413]">
              {isAr ? '01. المنهجية والمقترح' : '01. Proposal & UCD Process'}
            </h3>
            <p className="text-sm leading-relaxed text-[#5F5F59]">
              {isAr
                ? 'استعرض جميع أقسام مقترح Prof. Dr. Farouk Ibrahim الـ 9 ومراحل التصميم الخمس خلال أسبوع واحد.'
                : 'Inspect all 9 sections of Prof. Dr. Farouk Ibrahim’s proposal and the 5-phase 1-week UCD workflow.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('methodology')}
              className="cursor-pointer text-sm font-semibold text-[#1F4E3D] hover:underline"
            >
              {isAr ? 'عرض المنهجية' : 'View UCD Process'}
            </button>
          </div>

          <div className="p-7 space-y-3">
            <h3 className="text-lg font-semibold text-[#141413]">
              {isAr ? '02. مختبر اختبار الاستخدام' : '02. Usability Testing Lab'}
            </h3>
            <p className="text-sm leading-relaxed text-[#5F5F59]">
              {isAr
                ? 'قِس زمن إتمام المهام وسجّل الأخطاء وأجب عن استبيان SUS لحساب قابلية الاستخدام وتخزينها في PostgreSQL.'
                : 'Measure task completion time, track errors, and calculate SUS scores persisted to PostgreSQL.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('usability')}
              className="cursor-pointer text-sm font-semibold text-[#1F4E3D] hover:underline"
            >
              {isAr ? 'بدء الاختبار' : 'Open Usability Lab'}
            </button>
          </div>

          <div className="p-7 space-y-3">
            <h3 className="text-lg font-semibold text-[#141413]">
              {isAr ? '03. الملفات والتنزيلات الكاملة' : '03. Code & Documentation'}
            </h3>
            <p className="text-sm leading-relaxed text-[#5F5F59]">
              {isAr
                ? 'نزّل حزمة المشروع الكاملة (ZIP) أو كل ملف منفرد: HTML وCSS وJavaScript وJava وSQL والشرح الكامل والمختصر.'
                : 'Download the full ZIP package or individual HTML, CSS, JavaScript, Java, SQL, full report, and summary.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('downloads')}
              className="cursor-pointer text-sm font-semibold text-[#1F4E3D] hover:underline"
            >
              {isAr ? 'الانتقال للتنزيلات' : 'Go to Downloads'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
