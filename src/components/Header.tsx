import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { Language, ViewSection } from '../types';

interface HeaderProps {
  lang: Language;
  activeView: ViewSection;
  onNavigate: (view: ViewSection) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ id: ViewSection; labelAr: string; labelEn: string }> = [
  { id: 'store', labelAr: 'المتجر', labelEn: 'Store' },
  { id: 'methodology', labelAr: 'المنهجية', labelEn: 'UCD Process' },
  { id: 'usability', labelAr: 'اختبار الاستخدام', labelEn: 'Usability Lab' },
  { id: 'database', labelAr: 'قاعدة البيانات', labelEn: 'Database' },
  { id: 'downloads', labelAr: 'التنزيلات', labelEn: 'Downloads' },
];

export function Header({
  lang,
  activeView,
  onNavigate,
  cartCount,
  onOpenCart,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAr = lang === 'ar';

  const handleSelect = (view: ViewSection) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3E3DC] bg-[#F8F8F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 md:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('store')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-[#141413]"
        >
          {isAr ? 'مدار' : 'Madar'}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7"
          aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'}
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 text-sm transition-colors duration-150 pb-0.5 ${
                  active
                    ? 'font-semibold text-[#141413] border-b border-[#1F4E3D]'
                    : 'font-medium text-[#5F5F59] hover:text-[#141413]'
                }`}
              >
                {isAr ? item.labelAr : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={isAr ? `فتح السلة (${cartCount})` : `Open cart (${cartCount})`}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#1F4E3D] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#163A2D] min-h-[40px]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>{isAr ? 'السلة' : 'Bag'}</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={isAr ? 'القائمة' : 'Toggle menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E3E3DC] bg-white text-[#141413]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#E3E3DC] bg-white px-5 py-3 flex flex-col gap-1"
          aria-label={isAr ? 'قائمة الجوال' : 'Mobile navigation'}
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`cursor-pointer text-start rounded-md px-3 py-2.5 text-sm min-h-[44px] ${
                  active
                    ? 'bg-[#F1F1EC] font-semibold text-[#141413]'
                    : 'text-[#5F5F59] hover:bg-[#F8F8F6]'
                }`}
              >
                {isAr ? item.labelAr : item.labelEn}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
