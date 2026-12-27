import { useState } from 'react';
import { Check, Copy, Download, FileCode2, FileText, FolderArchive } from 'lucide-react';
import { DOWNLOADABLE_ARTIFACTS, type ArtifactFile } from '../data/downloadableArtifacts';
import type { Language } from '../types';

interface DownloadsViewProps {
  lang: Language;
}

export function DownloadsView({ lang }: DownloadsViewProps) {
  const isAr = lang === 'ar';
  const [selectedId, setSelectedId] = useState<string>(DOWNLOADABLE_ARTIFACTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedFile: ArtifactFile =
    DOWNLOADABLE_ARTIFACTS.find((f) => f.id === selectedId) ?? DOWNLOADABLE_ARTIFACTS[0];

  const handleCopy = async (file: ArtifactFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const getIcon = (category: ArtifactFile['category']) => {
    if (category === 'documentation') return FileText;
    return FileCode2;
  };

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-8 py-12 space-y-10">
      {/* Header + Primary Full Project Download */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E3E3DC] pb-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-[#141413]">
            {isAr ? 'مركز التنزيلات والأكواد البرمجية' : 'Project Downloads & Source Files'}
          </h1>
          <p className="max-w-2xl text-sm text-[#5F5F59]">
            {isAr
              ? 'نزّل حزمة المشروع الكاملة (.zip) أو أي ملف برمجي مستقل (HTML، CSS، JavaScript، Java) أو قاعدة البيانات (.sql) أو الشرح التفصيلي الكامل والملخص المختصر.'
              : 'Download the complete project ZIP archive or individual HTML, CSS, JavaScript, Java, live PostgreSQL SQL, full report, and concise summary files.'}
          </p>
        </div>

        <a
          href="/api/downloads/full-project"
          download="Madar_Human_Interface_System_Full_Project.zip"
          className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#1F4E3D] px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#163A2D] whitespace-nowrap shrink-0 min-h-[46px]"
        >
          <FolderArchive className="h-4 w-4" aria-hidden="true" />
          <span>
            {isAr ? 'تنزيل المشروع كامل (.zip)' : 'Download Full Project (.zip)'}
          </span>
        </a>
      </div>

      {/* Individual File Cards + Live Code Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          {DOWNLOADABLE_ARTIFACTS.map((file) => {
            const Icon = getIcon(file.category);
            const active = file.id === selectedFile.id;
            const downloadUrl =
              file.id === 'sql'
                ? '/api/database/export'
                : `/api/downloads/file/${file.id}`;

            return (
              <div
                key={file.id}
                className={`rounded-xl border p-4 transition-colors duration-150 ${
                  active
                    ? 'border-[#1F4E3D] bg-white shadow-sm'
                    : 'border-[#E3E3DC] bg-white hover:bg-[#F8F8F6]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className="flex flex-1 cursor-pointer items-start gap-3 text-start min-w-0"
                  >
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#1F4E3D]" aria-hidden="true" />
                    <div className="min-w-0 space-y-1 flex flex-col items-start">
                      <p className="text-sm font-semibold text-[#141413]">
                        {isAr ? file.titleAr : file.titleEn}
                      </p>
                      <p
                        className="font-mono text-xs text-[#5F5F59] truncate max-w-full"
                        dir="ltr"
                      >
                        {file.filename}
                      </p>
                      <p className="text-xs leading-relaxed text-[#5F5F59]">
                        {isAr ? file.descriptionAr : file.descriptionEn}
                      </p>
                    </div>
                  </button>

                  <a
                    href={downloadUrl}
                    download={file.filename}
                    aria-label={
                      isAr ? `تنزيل ${file.filename}` : `Download ${file.filename}`
                    }
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E3E3DC] bg-[#F8F8F6] text-[#141413] hover:bg-[#1F4E3D] hover:border-[#1F4E3D] hover:text-white transition-colors"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* File Preview Panel */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 overflow-hidden rounded-xl border border-[#E3E3DC] bg-[#141413] text-[#F1F1EC]">
          <div
            dir="ltr"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5"
          >
            <div className="min-w-0 text-left">
              <p className="font-mono text-xs font-semibold text-white truncate">
                {selectedFile.filename}
              </p>
              <p className="text-[11px] text-white/60">
                {selectedFile.language.toUpperCase()} · {selectedFile.content.split('\n').length}{' '}
                {isAr ? 'سطر' : 'lines'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(selectedFile)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10 min-h-[34px]"
              >
                {copiedId === selectedFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{isAr ? 'نسخ' : 'Copy'}</span>
                  </>
                )}
              </button>

              <a
                href={
                  selectedFile.id === 'sql'
                    ? '/api/database/export'
                    : `/api/downloads/file/${selectedFile.id}`
                }
                download={selectedFile.filename}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#1F4E3D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#28634E] min-h-[34px]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isAr ? 'تنزيل' : 'Download'}</span>
              </a>
            </div>
          </div>

          <pre
            dir="ltr"
            className="max-h-[600px] overflow-auto p-5 font-mono text-xs leading-relaxed text-[#E7E7E0] text-left"
          >
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
