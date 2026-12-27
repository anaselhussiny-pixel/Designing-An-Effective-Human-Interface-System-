import {
  EXPECTED_OUTCOMES,
  PROPOSAL_META,
  PROPOSAL_SECTIONS,
  TOOLS_AND_TECH,
  UCD_PHASES,
} from '../data/proposalContent';
import type { Language } from '../types';

interface MethodologyViewProps {
  lang: Language;
}

export function MethodologyView({ lang }: MethodologyViewProps) {
  const isAr = lang === 'ar';

  return (
    <div className="mx-auto max-w-5xl px-5 md:px-8 py-12 space-y-12">
      <header className="space-y-4 border-b border-[#E3E3DC] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5F59]">
          <span>{isAr ? PROPOSAL_META.proposalLabelAr : PROPOSAL_META.proposalLabelEn}</span>
          <span aria-hidden="true">·</span>
          <span>{PROPOSAL_META.supervisor}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{PROPOSAL_META.date}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#141413]">
          {isAr
            ? `1. ${PROPOSAL_META.projectTitleAr}`
            : `1. ${PROPOSAL_META.projectTitleEn}`}
        </h1>
      </header>

      {/* Sections 2–5 */}
      <div className="space-y-10">
        {PROPOSAL_SECTIONS.map((section) => (
          <section key={section.number} className="space-y-3 border-b border-[#E3E3DC] pb-8">
            <h2 className="text-xl font-bold text-[#141413]">
              {section.number}. {isAr ? section.titleAr : section.titleEn}
            </h2>
            {(isAr ? section.bodyAr : section.bodyEn)?.map((paragraph, idx) => (
              <p key={idx} className="max-w-3xl text-[15px] leading-relaxed text-[#5F5F59]">
                {paragraph}
              </p>
            ))}
            {(isAr ? section.bulletsAr : section.bulletsEn) && (
              <ul className="list-disc list-inside space-y-1.5 text-[15px] text-[#141413] pt-1">
                {(isAr ? section.bulletsAr : section.bulletsEn)?.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
            {(isAr ? section.secondaryTitleAr : section.secondaryTitleEn) && (
              <p className="pt-3 text-[15px] font-medium text-[#5F5F59]">
                {isAr ? section.secondaryTitleAr : section.secondaryTitleEn}
              </p>
            )}
            {(isAr ? section.secondaryBulletsAr : section.secondaryBulletsEn) && (
              <ul className="list-disc list-inside space-y-1.5 text-[15px] text-[#141413]">
                {(isAr ? section.secondaryBulletsAr : section.secondaryBulletsEn)?.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Section 6: UCD Methodology (5 Phases) */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold text-[#141413]">
            {isAr
              ? '6. المنهجية: التصميم المتمحور حول المستخدم (UCD)'
              : '6. Methodology: User-Centered Design (UCD)'}
          </h2>
          <p className="text-sm text-[#5F5F59]">
            {isAr
              ? 'تنفيذ المراحل الخمس ضمن جدول زمني مدته أسبوع واحد وربط كل مرحلة بميزة فعلية داخل النظام.'
              : 'All five UCD phases mapped to a 1-week timeline and live features in this system.'}
          </p>
        </div>

        <ol className="space-y-4">
          {UCD_PHASES.map((phase) => (
            <li
              key={phase.step}
              className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#141413]">
                  0{phase.step}. {isAr ? phase.titleAr : phase.titleEn}
                </h3>
                <span className="text-xs font-medium text-[#5F5F59] tabular-nums">
                  {isAr ? phase.dayWindowAr : phase.dayWindowEn}
                </span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-sm text-[#141413]">
                {(isAr ? phase.itemsAr : phase.itemsEn).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
              <p className="text-xs text-[#5F5F59] border-t border-[#E3E3DC] pt-3">
                {isAr ? phase.implementedInAppAr : phase.implementedInAppEn}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Sections 7, 8, 9 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#E3E3DC] pt-10">
        <section className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#141413]">
            {isAr ? '7. الأدوات والتقنيات' : '7. Tools and Technologies'}
          </h2>
          <dl className="space-y-3 text-sm">
            {TOOLS_AND_TECH.map((row) => (
              <div key={row.categoryEn} className="space-y-0.5">
                <dt className="text-[#5F5F59] text-xs font-medium">
                  {isAr ? row.categoryAr : row.categoryEn}
                </dt>
                <dd className="font-semibold text-[#141413]">
                  {isAr ? row.itemsAr : row.itemsEn}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#141413]">
            {isAr ? '8. المخرجات المتوقعة و9. المدة الزمنية' : '8. Expected Outcomes & 9. Timeline'}
          </h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-[#141413]">
            {EXPECTED_OUTCOMES.map((out, i) => (
              <li key={i}>{isAr ? out.ar : out.en}</li>
            ))}
          </ul>
          <div className="border-t border-[#E3E3DC] pt-4 flex items-center justify-between text-sm">
            <span className="text-[#5F5F59]">
              {isAr ? '9. المدة الزمنية للمشروع' : '9. Project Timeline'}
            </span>
            <span className="font-bold text-[#141413]">
              {isAr ? PROPOSAL_META.timelineAr : PROPOSAL_META.timelineEn}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#5F5F59]">
            <span>{PROPOSAL_META.supervisor}</span>
            <span className="tabular-nums">{PROPOSAL_META.date}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
