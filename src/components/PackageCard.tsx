import React from 'react';
import { BookOpen, CheckCircle2, Play } from 'lucide-react';
import { ExamAttempt, ExamMode, ExamPackage } from '../types/exam';

interface PackageCardProps {
  examPackage: ExamPackage;
  bestAttempt?: ExamAttempt;
  onStart: (pkg: ExamPackage, mode: ExamMode) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({
  examPackage,
  bestAttempt,
  onStart,
}) => {
  const isMath = examPackage.category === 'matematika';
  const isPassed = bestAttempt ? bestAttempt.score >= examPackage.passingScore : false;

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-colors hover:border-slate-300">
      <div>
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-700">
              {isMath ? 'High School Math' : 'Pedagogy'} ·{' '}
              {examPackage.isFoundation
                ? 'Foundation Pack (Easy)'
                : `Pack ${String(examPackage.packageNumber).padStart(2, '0')}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{examPackage.questions.length} Questions</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{examPackage.durationMinutes} Min</span>
          </div>

          {bestAttempt && (
            <span
              className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 ${
                isPassed ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">Score {bestAttempt.score.toFixed(1)}</span>
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-lg font-bold tracking-tight text-slate-900">
          {examPackage.title}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {examPackage.subtitle}
        </p>

        <p className="mt-4 text-xs text-slate-500 leading-relaxed">
          Topics: {examPackage.topics.join(' · ')}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onStart(examPackage, 'latihan')}
          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Practice & Review</span>
        </button>
        <button
          type="button"
          onClick={() => onStart(examPackage, 'tryout')}
          className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Exam Simulation</span>
        </button>
      </div>
    </article>
  );
};
