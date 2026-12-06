import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Trash2, AlertCircle } from 'lucide-react';
import { ExamAttempt, ExamPackage } from '../types/exam';

interface HistoryViewProps {
  attempts: ExamAttempt[];
  packages: ExamPackage[];
  onReviewAttempt: (attempt: ExamAttempt) => void;
  onClearHistory: () => void;
  onExplorePackages: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  attempts,
  packages,
  onReviewAttempt,
  onClearHistory,
  onExplorePackages,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = useMemo(() => {
    const mathAttempts = attempts.filter((a) => a.category === 'matematika');
    const pedAttempts = attempts.filter((a) => a.category === 'pedagogik');

    const avgMath =
      mathAttempts.length > 0
        ? mathAttempts.reduce((acc, cur) => acc + cur.score, 0) / mathAttempts.length
        : null;
    const avgPed =
      pedAttempts.length > 0
        ? pedAttempts.reduce((acc, cur) => acc + cur.score, 0) / pedAttempts.length
        : null;

    const completedPackageIds = new Set(attempts.map((a) => a.packageId));

    return {
      totalAttempts: attempts.length,
      completedPackages: completedPackageIds.size,
      totalPackages: packages.length,
      avgMath,
      avgPed,
    };
  }, [attempts, packages.length]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            History & Readiness Analysis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your score progress across all high school mathematics and pedagogy test packages.
          </p>
        </div>

        {attempts.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="py-2 lg:pr-6">
          <p className="text-xs text-slate-500">Packs Completed</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {stats.completedPackages} / {stats.totalPackages}
          </p>
        </div>
        <div className="py-2 lg:px-6">
          <p className="text-xs text-slate-500">Total Sessions Taken</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {stats.totalAttempts}
          </p>
        </div>
        <div className="py-2 lg:px-6">
          <p className="text-xs text-slate-500">Average Math Score</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-blue-700">
            {stats.avgMath !== null ? stats.avgMath.toFixed(1) : '—'}
          </p>
        </div>
        <div className="py-2 lg:pl-6">
          <p className="text-xs text-slate-500">Average Pedagogy Score</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {stats.avgPed !== null ? stats.avgPed.toFixed(1) : '—'}
          </p>
        </div>
      </section>

      {attempts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No Practice History Yet</h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Start taking any high school mathematics or pedagogy package to view your scores and topic breakdown here.
          </p>
          <button
            type="button"
            onClick={onExplorePackages}
            className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
          >
            Browse Test Packs
          </button>
        </div>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-5">Test Package</th>
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Correct</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Completed At</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {attempts.map((attempt) => {
                  const pkg = packages.find((p) => p.id === attempt.packageId);
                  const passing = pkg?.passingScore ?? 70;
                  const passed = attempt.score >= passing;

                  return (
                    <tr key={attempt.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-5 font-medium text-slate-900 max-w-xs truncate">
                        {pkg
                          ? `${pkg.category === 'matematika' ? 'Math' : 'Pedagogy'} ${
                              pkg.isFoundation ? 'Foundation Pack (Easy)' : `Pack ${pkg.packageNumber}`
                            }: ${pkg.title}`
                          : attempt.packageTitle}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {attempt.mode === 'tryout' ? 'Simulation' : 'Practice'}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {attempt.correctCount}/{attempt.totalQuestions}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {attempt.score.toFixed(1)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {passed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Passed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Needs Review</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateTime(attempt.completedAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onReviewAttempt(attempt)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:bg-blue-50 rounded-lg cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {confirmClear && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <h3 className="text-base font-semibold text-slate-900">Clear All History?</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              All recorded scores and test session logs will be permanently deleted from this browser.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
