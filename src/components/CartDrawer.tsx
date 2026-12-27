import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, LogIn, Minus, Plus, Trash2, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CartItem, Language } from '../types';
import {
  calculateCartTotals,
  formatCurrency,
  validateCheckoutForm,
  type CheckoutFormInput,
} from '../utils/hciMath';
import { authFetch } from '../lib/firebase';

interface CartDrawerProps {
  open: boolean;
  lang: Language;
  items: CartItem[];
  user: User | null;
  onClose: () => void;
  onUpdateQuantity: (productId: number, variant: string, delta: number) => void;
  onRemoveItem: (productId: number, variant: string) => void;
  onClearCart: () => void;
  onSignIn: () => void;
  onOrderSaved: () => void;
}

export function CartDrawer({
  open,
  lang,
  items,
  user,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSignIn,
  onOrderSaved,
}: CartDrawerProps) {
  const isAr = lang === 'ar';
  const totals = calculateCartTotals(
    items.map((item) => ({
      unitPriceCents: item.product.priceCents,
      quantity: item.quantity,
    })),
  );

  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    customerPhone: '',
    shippingAddress: '',
    postalCode: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormInput, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalCents: number;
    persisted: boolean;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (items.length === 0) {
      setSubmitError(
        isAr
          ? 'السلة فارغة. أضف منتجاً واحداً على الأقل قبل تأكيد الطلب.'
          : 'Your bag is empty. Add at least one item before confirming.',
      );
      return;
    }

    const validation = validateCheckoutForm(form, lang);
    setErrors(validation.errors);
    if (!validation.valid) return;

    if (!user) {
      // Allow testing the interactive receipt while honestly indicating it is local-only until signed in
      setConfirmedOrder({
        orderNumber: `MDR-DEMO-${String(Date.now()).slice(-4)}`,
        totalCents: totals.totalCents,
        persisted: false,
      });
      onClearCart();
      setForm({ customerName: '', customerPhone: '', shippingAddress: '', postalCode: '' });
      return;
    }

    setSubmitting(true);
    try {
      const response = await authFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          shippingAddress: form.shippingAddress,
          postalCode: form.postalCode,
          items: items.map((item) => ({
            productId: item.product.id,
            variant: item.variant,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order.');
      }
      setConfirmedOrder({
        orderNumber: data.order.orderNumber,
        totalCents: data.order.totalCents,
        persisted: true,
      });
      onClearCart();
      setForm({ customerName: '', customerPhone: '', shippingAddress: '', postalCode: '' });
      onOrderSaved();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذّر حفظ الطلب. يرجى المحاولة مرة أخرى.'
            : 'Could not save your order. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'سلة التسوق' : 'Shopping bag'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-s border-[#E3E3DC] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E3E3DC] px-6 py-4">
          <h2 className="text-lg font-bold text-[#141413]">
            {isAr ? `سلة التسوق (${totals.itemCount})` : `Shopping Bag (${totals.itemCount})`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق السلة' : 'Close bag'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E3E3DC] text-[#141413] hover:bg-[#F1F1EC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {confirmedOrder ? (
            <div className="rounded-xl border border-[#E3E3DC] bg-[#F8F8F6] p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#1F4E3D]" />
              <h3 className="text-lg font-bold text-[#141413]">
                {isAr
                  ? `تم تأكيد الطلب ${confirmedOrder.orderNumber}`
                  : `Order ${confirmedOrder.orderNumber} Confirmed`}
              </h3>
              <p className="text-sm text-[#5F5F59]">
                {confirmedOrder.persisted
                  ? isAr
                    ? 'تم حفظ طلبك بنجاح في قاعدة بيانات PostgreSQL وهو قيد التجهيز.'
                    : 'Your order has been saved to PostgreSQL and is being prepared for shipment.'
                  : isAr
                    ? 'تمت تجربة نموذج الطلب بنجاح (معاينة محلية). سجّل الدخول بحساب Google لحفظ الطلبات في قاعدة البيانات.'
                    : 'Checkout flow validated locally. Sign in with Google to save orders to PostgreSQL.'}
              </p>
              <p className="text-base font-semibold text-[#141413] tabular-nums">
                {formatCurrency(confirmedOrder.totalCents, lang)}
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="cursor-pointer rounded-lg bg-[#1F4E3D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163A2D] min-h-[42px]"
              >
                {isAr ? 'متابعة التسوق' : 'Continue Shopping'}
              </button>
            </div>
          ) : (
            <>
              {/* Free shipping threshold progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[#5F5F59]">
                  <span>
                    {totals.qualifiesForFreeShipping
                      ? isAr
                        ? 'مبروك! حصلت على شحن مجاني'
                        : 'Free shipping unlocked'
                      : isAr
                        ? `أضف ${formatCurrency(totals.amountToFreeShippingCents, lang)} للشحن المجاني`
                        : `Add ${formatCurrency(totals.amountToFreeShippingCents, lang)} more for free shipping`}
                  </span>
                  <span className="tabular-nums">{totals.freeShippingProgressPercent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F1EC]">
                  <div
                    className="h-full bg-[#1F4E3D] transition-all duration-200"
                    style={{ width: `${totals.freeShippingProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Cart items */}
              {items.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#5F5F59]">
                  {isAr
                    ? 'سلة التسوق فارغة حالياً. اختر منتجاً للبدء.'
                    : 'Your shopping bag is currently empty.'}
                </div>
              ) : (
                <ul className="divide-y divide-[#E3E3DC]">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.variant}`}
                      className="flex gap-4 py-4"
                    >
                      <img
                        src={item.product.imageUrl}
                        alt={isAr ? item.product.nameAr : item.product.nameEn}
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 shrink-0 rounded-lg bg-[#F1F1EC] object-cover"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#141413] truncate">
                            {isAr ? item.product.nameAr : item.product.nameEn}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.product.id, item.variant)}
                            aria-label={
                              isAr
                                ? `حذف ${item.product.nameAr}`
                                : `Remove ${item.product.nameEn}`
                            }
                            className="cursor-pointer text-[#5F5F59] hover:text-[#B54533] p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#5F5F59]">{item.variant}</p>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-1 rounded-md border border-[#E3E3DC]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.product.id, item.variant, -1)
                              }
                              aria-label={isAr ? 'تقليل الكمية' : 'Decrease quantity'}
                              className="cursor-pointer p-1.5 text-[#141413] hover:bg-[#F1F1EC]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.product.id, item.variant, 1)
                              }
                              aria-label={isAr ? 'زيادة الكمية' : 'Increase quantity'}
                              className="cursor-pointer p-1.5 text-[#141413] hover:bg-[#F1F1EC]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#141413] tabular-nums">
                            {formatCurrency(item.product.priceCents * item.quantity, lang)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Totals */}
              <div className="space-y-2 border-t border-[#E3E3DC] pt-4 text-sm">
                <div className="flex justify-between text-[#5F5F59]">
                  <span>{isAr ? 'الإجمالي الفرعي' : 'Subtotal'}</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.subtotalCents, lang)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5F5F59]">
                  <span>{isAr ? 'الشحن' : 'Shipping'}</span>
                  <span className="tabular-nums">
                    {totals.shippingCents === 0
                      ? isAr
                        ? 'مجاني'
                        : 'Free'
                      : formatCurrency(totals.shippingCents, lang)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E3E3DC] pt-2 text-base font-bold text-[#141413]">
                  <span>{isAr ? 'الإجمالي' : 'Total'}</span>
                  <span className="tabular-nums">
                    {formatCurrency(totals.totalCents, lang)}
                  </span>
                </div>
              </div>

              {/* COD Verification Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-3 border-t border-[#E3E3DC] pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#141413]">
                    {isAr ? 'الدفع عند الاستلام' : 'Cash on Delivery'}
                  </h3>
                  {!user && (
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#1F4E3D] hover:underline"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      <span>{isAr ? 'حفظ في PostgreSQL' : 'Sign in to save'}</span>
                    </button>
                  )}
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#141413]">
                    {isAr ? 'الاسم الكامل' : 'Full Name'}
                  </span>
                  <input
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder={isAr ? 'مثال: أحمد علي' : 'e.g. Farouk Ibrahim'}
                    className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2.5 text-sm text-[#141413] placeholder:text-[#9A9A92]"
                  />
                  {errors.customerName && (
                    <span className="block text-xs text-[#B54533]" role="alert">
                      {errors.customerName}
                    </span>
                  )}
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#141413]">
                    {isAr ? 'رقم الهاتف' : 'Phone Number'}
                  </span>
                  <input
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="+20 100 555 0199"
                    dir="ltr"
                    className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2.5 text-sm text-[#141413] placeholder:text-[#9A9A92]"
                  />
                  {errors.customerPhone && (
                    <span className="block text-xs text-[#B54533]" role="alert">
                      {errors.customerPhone}
                    </span>
                  )}
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#141413]">
                    {isAr ? 'عنوان التوصيل' : 'Shipping Address'}
                  </span>
                  <input
                    type="text"
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    placeholder={isAr ? 'الشارع، المبنى، المدينة' : 'Street, building, city'}
                    className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2.5 text-sm text-[#141413] placeholder:text-[#9A9A92]"
                  />
                  {errors.shippingAddress && (
                    <span className="block text-xs text-[#B54533]" role="alert">
                      {errors.shippingAddress}
                    </span>
                  )}
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#141413]">
                    {isAr ? 'الرمز البريدي' : 'Postal Code'}
                  </span>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="11511"
                    dir="ltr"
                    className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2.5 text-sm text-[#141413] placeholder:text-[#9A9A92]"
                  />
                  {errors.postalCode && (
                    <span className="block text-xs text-[#B54533]" role="alert">
                      {errors.postalCode}
                    </span>
                  )}
                </label>

                {submitError && (
                  <p className="text-xs font-medium text-[#B54533]" role="alert">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full cursor-pointer rounded-lg bg-[#1F4E3D] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#163A2D] disabled:opacity-60 min-h-[44px]"
                >
                  {submitting
                    ? isAr
                      ? 'جارٍ تأكيد الطلب...'
                      : 'Confirming Order...'
                    : isAr
                      ? 'تأكيد الطلب'
                      : 'Confirm Order'}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
