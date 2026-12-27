import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  LogIn,
  Play,
  RotateCcw,
  Save,
  Square,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { Language, MetricsSummary, UsabilityTask, UserHistory } from '../types';
import {
  calculateSusScore,
  evaluateTaskPerformance,
  formatDuration,
} from '../utils/hciMath';
import { authFetch } from '../lib/firebase';

interface UsabilityLabViewProps {
  lang: Language;
  tasks: UsabilityTask[];
  summary: MetricsSummary | null;
  history: UserHistory | null;
  user: User | null;
  onSignIn: () => void;
  onDataUpdated: () => void;
}

const LIKERT_FIELDS = [
  { key: 'learnability', ar: 'قابلية التعلم (Learnability)', en: 'Learnability' },
  { key: 'efficiency', ar: 'الكفاءة وسرعة الأداء (Efficiency)', en: 'Efficiency' },
  { key: 'memorability', ar: 'قابلية التذكر (Memorability)', en: 'Memorability' },
  { key: 'errorPrevention', ar: 'منع الأخطاء (Error Prevention)', en: 'Error Prevention' },
  { key: 'satisfaction', ar: 'الرضا العام عن التجربة (Satisfaction)', en: 'User Satisfaction' },
] as const;

export function UsabilityLabView({
  lang,
  tasks,
  summary,
  history,
  user,
  onSignIn,
  onDataUpdated,
}: UsabilityLabViewProps) {
  const isAr = lang === 'ar';
  const [selectedTaskId, setSelectedTaskId] = useState<number>(tasks[0]?.id ?? 0);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [notes, setNotes] = useState('');
  const [sessionStatus, setSessionStatus] = useState<string | null>(null);
  const [savingSession, setSavingSession] = useState(false);

  const [ratings, setRatings] = useState({
    learnability: 4,
    efficiency: 4,
    memorability: 4,
    errorPrevention: 4,
    satisfaction: 5,
  });
  const [comment, setComment] = useState('');
  const [surveyStatus, setSurveyStatus] = useState<string | null>(null);
  const [savingSurvey, setSavingSurvey] = useState(false);

  useEffect(() => {
    if (!selectedTaskId && tasks.length > 0) {
      setSelectedTaskId(tasks[0].id);
    }
  }, [tasks, selectedTaskId]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const activeTask = tasks.find((t) => t.id === selectedTaskId) ?? tasks[0];
  const liveSus = calculateSusScore(ratings);
  const performance = activeTask
    ? evaluateTaskPerformance(Math.max(1, elapsedSec), activeTask.targetTimeSec, errorCount)
    : null;

  const handleSaveSession = async () => {
    if (!activeTask) return;
    setRunning(false);
    const recordedSeconds = Math.max(1, elapsedSec);

    if (!user) {
      setSessionStatus(
        isAr
          ? `تم قياس المهمة (${recordedSeconds}ث، أخطاء: ${errorCount}). سجّل الدخول بحساب Google لحفظ الجلسة في PostgreSQL.`
          : `Task measured (${recordedSeconds}s, errors: ${errorCount}). Sign in with Google to save to PostgreSQL.`,
      );
      return;
    }

    setSavingSession(true);
    setSessionStatus(null);
    try {
      const response = await authFetch('/api/usability-sessions', {
        method: 'POST',
        body: JSON.stringify({
          taskId: activeTask.id,
          completionTimeSec: recordedSeconds,
          errorCount,
          completed: true,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save session.');
      setSessionStatus(
        isAr
          ? 'تم حفظ جلسة اختبار الاستخدام في قاعدة بيانات PostgreSQL بنجاح.'
          : 'Usability session saved to PostgreSQL.',
      );
      setNotes('');
      onDataUpdated();
    } catch (err) {
      setSessionStatus(
        err instanceof Error ? err.message : isAr ? 'تعذّر حفظ الجلسة.' : 'Could not save session.',
      );
    } finally {
      setSavingSession(false);
    }
  };

  const handleDeleteSession = async (sessionId: number) => {
    if (!user) return;
    try {
      const response = await authFetch(`/api/usability-sessions/${sessionId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        onDataUpdated();
      }
    } catch {
      // Ignore transient UI error gracefully
    }
  };

  const handleSubmitSurvey = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setSurveyStatus(
        isAr
          ? `نتيجتك الحالية: ${liveSus.score}/100 (${liveSus.gradeAr}). سجّل الدخول لحفظ التقييم في قاعدة البيانات.`
          : `Calculated score: ${liveSus.score}/100 (${liveSus.grade}). Sign in to persist to PostgreSQL.`,
      );
      return;
    }

    setSavingSurvey(true);
    setSurveyStatus(null);
    try {
      const response = await authFetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          learnabilityScore: ratings.learnability,
          efficiencyScore: ratings.efficiency,
          memorabilityScore: ratings.memorability,
          errorPreventionScore: ratings.errorPrevention,
          satisfactionScore: ratings.satisfaction,
          comment: comment.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save survey.');
      setSurveyStatus(
        isAr
          ? `تم حفظ الاستبيان بنجاح — نتيجة SUS: ${data.sus.score}/100 (${data.sus.gradeAr}).`
          : `Survey saved — SUS Score: ${data.sus.score}/100 (${data.sus.grade}).`,
      );
      setComment('');
      onDataUpdated();
    } catch (err) {
      setSurveyStatus(
        err instanceof Error ? err.message : isAr ? 'تعذّر حفظ الاستبيان.' : 'Could not save survey.',
      );
    } finally {
      setSavingSurvey(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E3E3DC] pb-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-[#141413]">
            {isAr ? 'مختبر اختبار قابلية الاستخدام (HCI Lab)' : 'Usability Testing Lab'}
          </h1>
          <p className="max-w-2xl text-sm text-[#5F5F59]">
            {isAr
              ? 'قِس زمن إتمام المهام، وسجّل الأخطاء، وقيّم الواجهة عبر استبيان SUS (مقياس 0–100) مع حفظ النتائج في PostgreSQL.'
              : 'Measure task completion time, log user errors, and submit a 5-dimension SUS survey stored in PostgreSQL.'}
          </p>
        </div>

        {!user && (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E3E3DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#141413] hover:bg-[#F1F1EC] whitespace-nowrap min-h-[42px]"
          >
            <LogIn className="h-4 w-4 text-[#1F4E3D]" />
            <span>{isAr ? 'سجّل الدخول لحفظ النتائج' : 'Sign in to save results'}</span>
          </button>
        )}
      </div>

      {/* Real Aggregated PostgreSQL Summary */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x rtl:divide-x-reverse divide-[#E3E3DC] rounded-xl border border-[#E3E3DC] bg-white">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5F5F59]">
              {isAr ? 'جلسات الاختبار المسجلة' : 'Recorded Sessions'}
            </p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">
              {summary.sessionsCount}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5F5F59]">
              {isAr ? 'متوسط زمن المهمة' : 'Avg Completion Time'}
            </p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">
              {summary.avgCompletionTimeSec}s
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5F5F59]">
              {isAr ? 'متوسط الأخطاء' : 'Avg Error Count'}
            </p>
            <p className="text-2xl font-bold text-[#141413] tabular-nums">
              {summary.avgErrorCount}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5F5F59]">
              {isAr ? 'متوسط مؤشر SUS' : 'Mean SUS Score'}
            </p>
            <p className="text-2xl font-bold text-[#1F4E3D] tabular-nums">
              {summary.feedbackCount > 0 ? `${summary.avgSusScore}/100` : '—'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Live Task Timer */}
        <section className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#141413]">
              {isAr ? '1. مؤقت إتمام المهمة' : '1. Task Completion Timer'}
            </h2>
            <p className="text-xs text-[#5F5F59]">
              {isAr
                ? 'اختر مهمة اختبار، ابدأ المؤقت، وسجّل أي أخطاء تفاعل.'
                : 'Select a usability task, run the stopwatch, and log interaction errors.'}
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#141413]">
              {isAr ? 'مهمة الاختبار' : 'Active Task'}
            </span>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(Number(e.target.value))}
              className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2.5 text-sm text-[#141413]"
            >
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.code}: {isAr ? task.titleAr : task.titleEn} ({task.targetTimeSec}s)
                </option>
              ))}
            </select>
          </label>

          {activeTask && (
            <div className="rounded-lg bg-[#F8F8F6] p-4 space-y-1 text-sm">
              <p className="font-medium text-[#141413]">
                {isAr ? activeTask.descriptionAr : activeTask.descriptionEn}
              </p>
              <p className="text-xs text-[#5F5F59]">
                {activeTask.ucdPrinciple} ·{' '}
                {isAr
                  ? `الزمن المستهدف: ${activeTask.targetTimeSec} ثانية`
                  : `Target time: ${activeTask.targetTimeSec}s`}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between border-y border-[#E3E3DC] py-5">
            <div>
              <p className="text-xs text-[#5F5F59]">
                {isAr ? 'الزمن المنقضي' : 'Elapsed Time'}
              </p>
              <p
                className="font-mono text-4xl font-bold text-[#141413] tabular-nums"
                dir="ltr"
              >
                {formatDuration(elapsedSec)}
              </p>
            </div>
            <div className="text-end">
              <p className="text-xs text-[#5F5F59]">
                {isAr ? 'عدد الأخطاء' : 'Errors Logged'}
              </p>
              <p className="font-mono text-4xl font-bold text-[#141413] tabular-nums">
                {errorCount}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!running ? (
              <button
                type="button"
                onClick={() => setRunning(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1F4E3D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A2D] min-h-[42px]"
              >
                <Play className="h-4 w-4" />
                <span>{isAr ? 'بدء' : 'Start'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2A2A28] min-h-[42px]"
              >
                <Square className="h-4 w-4" />
                <span>{isAr ? 'إيقاف' : 'Stop'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setErrorCount((c) => c + 1)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E3E3DC] bg-white px-4 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F1F1EC] min-h-[42px]"
            >
              <AlertCircle className="h-4 w-4 text-[#B54533]" />
              <span>{isAr ? 'تسجيل خطأ' : 'Log Error'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsedSec(0);
                setErrorCount(0);
                setSessionStatus(null);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E3E3DC] bg-white px-4 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F1F1EC] min-h-[42px]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{isAr ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>

          {performance && elapsedSec > 0 && (
            <p className="text-xs font-medium text-[#1F4E3D]">
              {isAr ? performance.ratingAr : performance.ratingEn}
            </p>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#141413]">
              {isAr ? 'ملاحظات المراقب (اختياري)' : 'Observer Notes (optional)'}
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isAr ? 'مثال: وجد المستخدم زر التصفية مباشرة.' : 'e.g. User located filter bar immediately.'
              }
              className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2 text-sm text-[#141413]"
            />
          </label>

          <button
            type="button"
            disabled={savingSession}
            onClick={handleSaveSession}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1F4E3D] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F4E3D] hover:bg-[#F1F1EC] disabled:opacity-60 min-h-[44px]"
          >
            <Save className="h-4 w-4" />
            <span>
              {savingSession
                ? isAr
                  ? 'جارٍ الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ جلسة الاختبار'
                  : 'Save Test Session'}
            </span>
          </button>

          {sessionStatus && (
            <p className="text-xs text-[#1F4E3D] font-medium" role="status">
              {sessionStatus}
            </p>
          )}
        </section>

        {/* SUS Survey */}
        <form
          onSubmit={handleSubmitSurvey}
          className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#141413]">
                {isAr ? '2. استبيان قابلية الاستخدام (SUS)' : '2. UX & SUS Survey'}
              </h2>
              <p className="text-xs text-[#5F5F59]">
                {isAr ? 'قيّم كل معيار من 1 إلى 5 لحساب النتيجة.' : 'Rate each UCD dimension from 1 to 5.'}
              </p>
            </div>
            <div className="text-end shrink-0">
              <p dir="ltr" className="font-mono text-2xl font-bold text-[#1F4E3D] tabular-nums">
                {liveSus.score}/100
              </p>
              <p className="text-xs font-medium text-[#5F5F59]">
                {isAr ? liveSus.gradeAr : liveSus.grade}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {LIKERT_FIELDS.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <label htmlFor={`sus-${field.key}`} className="font-medium text-[#141413]">
                    {isAr ? field.ar : field.en}
                  </label>
                  <span dir="ltr" className="font-mono text-sm font-semibold text-[#141413] tabular-nums">
                    {ratings[field.key]} / 5
                  </span>
                </div>
                <input
                  id={`sus-${field.key}`}
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={ratings[field.key]}
                  onChange={(e) =>
                    setRatings((prev) => ({
                      ...prev,
                      [field.key]: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#1F4E3D]"
                />
              </div>
            ))}
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[#141413]">
              {isAr ? 'ملاحظات أو مقترحات تحسين' : 'Feedback & Refinement Suggestions'}
            </span>
            <textarea
              rows={2}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isAr ? 'ما الذي يمكن تحسينه في الواجهة؟' : 'What should be refined next?'
              }
              className="w-full rounded-lg border border-[#E3E3DC] bg-white px-3 py-2 text-sm text-[#141413]"
            />
          </label>

          <button
            type="submit"
            disabled={savingSurvey}
            className="w-full cursor-pointer rounded-lg bg-[#1F4E3D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163A2D] disabled:opacity-60 min-h-[44px]"
          >
            {savingSurvey
              ? isAr
                ? 'جارٍ الإرسال...'
                : 'Submitting...'
              : isAr
                ? 'إرسال التقييم وحساب النتيجة'
                : 'Submit UX Evaluation'}
          </button>

          {surveyStatus && (
            <p className="text-xs font-medium text-[#1F4E3D]" role="status">
              {surveyStatus}
            </p>
          )}
        </form>
      </div>

      {/* Signed-in User History Table */}
      {user && history && (history.sessions.length > 0 || history.feedback.length > 0) && (
        <section className="rounded-xl border border-[#E3E3DC] bg-white p-6 space-y-4 overflow-x-auto">
          <h2 className="text-lg font-bold text-[#141413]">
            {isAr ? 'سجل جلساتك المحفوظة في قاعدة البيانات' : 'Your Saved Sessions'}
          </h2>
          {history.sessions.length > 0 && (
            <table className="w-full text-sm text-start">
              <thead className="border-b border-[#E3E3DC] text-xs text-[#5F5F59]">
                <tr>
                  <th className="py-2.5 pe-4 text-start font-medium">
                    {isAr ? 'المهمة' : 'Task'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-medium">
                    {isAr ? 'الزمن' : 'Time'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-medium">
                    {isAr ? 'الأخطاء' : 'Errors'}
                  </th>
                  <th className="py-2.5 px-4 text-start font-medium">
                    {isAr ? 'ملاحظات' : 'Notes'}
                  </th>
                  <th className="py-2.5 ps-4 text-end font-medium">
                    {isAr ? 'حذف' : 'Remove'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E3DC]">
                {history.sessions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 pe-4 font-medium text-[#141413]">
                      {s.taskCode} — {isAr ? s.taskTitleAr : s.taskTitleEn}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {s.completionTimeSec}s / {s.targetTimeSec}s
                    </td>
                    <td className="py-3 px-4 tabular-nums">{s.errorCount}</td>
                    <td className="py-3 px-4 text-[#5F5F59]">{s.notes || '—'}</td>
                    <td className="py-3 ps-4 text-end">
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s.id)}
                        aria-label={isAr ? `حذف الجلسة ${s.id}` : `Delete session ${s.id}`}
                        className="cursor-pointer p-1 text-[#5F5F59] hover:text-[#B54533]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}
