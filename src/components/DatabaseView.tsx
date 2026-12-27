import { useState } from 'react';
import { Download } from 'lucide-react';
import {
  CATEGORY_LABELS,
  type Language,
  type MetricsSummary,
  type Product,
  type UsabilityTask,
} from '../types';
import { formatCurrency } from '../utils/hciMath';

interface DatabaseViewProps {
  lang: Language;
  products: Product[];
  tasks: UsabilityTask[];
  summary: MetricsSummary | null;
}

const SCHEMA_TABLES = [
  {
    name: 'users',
    columns: 'id (PK), uid (UNIQUE), email, display_name, role, created_at',
    purposeAr: 'حسابات المستخدمين المرتبطة بـ Firebase Auth.',
    purposeEn: 'Authenticated user accounts linked to Firebase UID.',
  },
  {
    name: 'products',
    columns: 'id (PK), slug (UNIQUE), category, name_en, name_ar, price_cents, stock, variant_options',
    purposeAr: 'كتالوج المنتجات ثنائي اللغة والأسعار والمخزون.',
    purposeEn: 'Bilingual product catalog, pricing, variants, and stock.',
  },
  {
    name: 'orders',
    columns: 'id (PK), order_number (UNIQUE), user_id (FK), customer_name, total_cents, status',
    purposeAr: 'الطلبات المؤكدة بنظام الدفع عند الاستلام.',
    purposeEn: 'Confirmed Cash-on-Delivery customer orders.',
  },
  {
    name: 'order_items',
    columns: 'id (PK), order_id (FK), product_id (FK), variant, quantity, unit_price_cents',
    purposeAr: 'العناصر التفصيلية داخل كل طلب.',
    purposeEn: 'Line-item details referencing orders and products.',
  },
  {
    name: 'usability_tasks',
    columns: 'id (PK), code (UNIQUE), title_en, title_ar, target_time_sec, ucd_principle',
    purposeAr: 'مهام اختبار قابلية الاستخدام الخمس (T1–T5).',
    purposeEn: 'Five standardized usability testing tasks (T1–T5).',
  },
  {
    name: 'usability_sessions',
    columns: 'id (PK), user_id (FK), task_id (FK), completion_time_sec, error_count, completed, notes',
    purposeAr: 'نتائج اختبارات المستخدمين من حيث الزمن والأخطاء.',
    purposeEn: 'Recorded task completion durations and error counts.',
  },
  {
    name: 'ux_feedback',
    columns: 'id (PK), user_id (FK), learnability, efficiency, memorability, error_prevention, satisfaction, sus_score',
    purposeAr: 'استبيانات تجربة الاستخدام وحساب مؤشر SUS.',
    purposeEn: 'Likert ratings and computed System Usability Scale score.',
  },
];

export function DatabaseView({ lang, products, tasks, summary }: DatabaseViewProps) {
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<'schema' | 'products' | 'tasks'>('schema');

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E3E3DC] pb-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-[#141413]">
            {isAr ? 'مخطط قاعدة البيانات (PostgreSQL)' : 'Database Schema & Live Records'}
          </h1>
          <p className="max-w-2xl text-sm text-[#5F5F59]">
            {isAr
              ? 'سبعة جداول علائقية مترابطة تغطي المتجر الإلكتروني ومختبر اختبار قابلية الاستخدام، جاهزة للتنزيل كملف SQL كامل.'
              : 'Seven normalized relational tables powering the storefront and usability lab, ready to export as SQL.'}
          </p>
        </div>

        <a
          href="/api/database/export"
          download="madar_database_live.sql"
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1F4E3D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163A2D] whitespace-nowrap min-h-[44px]"
        >
          <Download className="h-4 w-4" />
          <span>{isAr ? 'تنزيل قاعدة البيانات (.sql)' : 'Download Database (.sql)'}</span>
        </a>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x rtl:divide-x-reverse divide-[#E3E3DC] rounded-xl border border-[#E3E3DC] bg-white">
          <div className="p-5">
            <p className="text-xs text-[#5F5F59]">{isAr ? 'المنتجات' : 'Products'}</p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">{summary.productsCount}</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F5F59]">{isAr ? 'مهام الاختبار' : 'Usability Tasks'}</p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">{summary.tasksCount}</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F5F59]">{isAr ? 'الطلبات' : 'Orders'}</p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">{summary.ordersCount}</p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#5F5F59]">{isAr ? 'التقييمات' : 'UX Surveys'}</p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">{summary.feedbackCount}</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-1 rounded-lg bg-[#F1F1EC] p-1 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('schema')}
          className={`cursor-pointer rounded-md px-4 py-2 text-xs font-medium min-h-[36px] ${
            activeTab === 'schema'
              ? 'bg-white text-[#141413] font-semibold shadow-sm'
              : 'text-[#5F5F59] hover:text-[#141413]'
          }`}
        >
          {isAr ? 'الجداول والعلاقات (7)' : 'Schema & Relations (7)'}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`cursor-pointer rounded-md px-4 py-2 text-xs font-medium min-h-[36px] ${
            activeTab === 'products'
              ? 'bg-white text-[#141413] font-semibold shadow-sm'
              : 'text-[#5F5F59] hover:text-[#141413]'
          }`}
        >
          {isAr ? `المنتجات (${products.length})` : `Products (${products.length})`}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className={`cursor-pointer rounded-md px-4 py-2 text-xs font-medium min-h-[36px] ${
            activeTab === 'tasks'
              ? 'bg-white text-[#141413] font-semibold shadow-sm'
              : 'text-[#5F5F59] hover:text-[#141413]'
          }`}
        >
          {isAr ? `المهام (${tasks.length})` : `Tasks (${tasks.length})`}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E3E3DC] bg-white">
        {activeTab === 'schema' && (
          <table className="w-full text-sm text-start">
            <thead className="border-b border-[#E3E3DC] bg-[#F8F8F6] text-xs text-[#5F5F59]">
              <tr>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'اسم الجدول' : 'Table'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'الأعمدة الأساسية' : 'Columns'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'الغرض' : 'Purpose'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E3DC]">
              {SCHEMA_TABLES.map((t) => (
                <tr key={t.name}>
                  <td className="px-5 py-4 font-mono font-semibold text-[#141413] whitespace-nowrap" dir="ltr">
                    {t.name}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#5F5F59]" dir="ltr">
                    {t.columns}
                  </td>
                  <td className="px-5 py-4 text-[#141413]">
                    {isAr ? t.purposeAr : t.purposeEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'products' && (
          <table className="w-full text-sm text-start">
            <thead className="border-b border-[#E3E3DC] bg-[#F8F8F6] text-xs text-[#5F5F59]">
              <tr>
                <th className="px-5 py-3.5 text-start font-semibold">ID</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'المنتج' : 'Product'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'التصنيف' : 'Category'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'السعر' : 'Price'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'المخزون' : 'Stock'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E3DC]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5 font-mono tabular-nums">{p.id}</td>
                  <td className="px-5 py-3.5 font-medium text-[#141413]">
                    {isAr ? p.nameAr : p.nameEn}
                  </td>
                  <td className="px-5 py-3.5 text-[#5F5F59]">
                    {CATEGORY_LABELS[p.category]?.[lang] ?? p.category}
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums">
                    {formatCurrency(p.priceCents, lang)}
                  </td>
                  <td className="px-5 py-3.5 font-mono tabular-nums">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === 'tasks' && (
          <table className="w-full text-sm text-start">
            <thead className="border-b border-[#E3E3DC] bg-[#F8F8F6] text-xs text-[#5F5F59]">
              <tr>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'الرمز' : 'Code'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'المهمة' : 'Task'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'المبدأ' : 'UCD Principle'}</th>
                <th className="px-5 py-3.5 text-start font-semibold">{isAr ? 'الزمن المستهدف' : 'Target Time'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E3DC]">
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3.5 font-mono font-semibold">{t.code}</td>
                  <td className="px-5 py-3.5 font-medium text-[#141413]">
                    {isAr ? t.titleAr : t.titleEn}
                  </td>
                  <td className="px-5 py-3.5 text-[#5F5F59]">{t.ucdPrinciple}</td>
                  <td className="px-5 py-3.5 font-mono tabular-nums">{t.targetTimeSec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
