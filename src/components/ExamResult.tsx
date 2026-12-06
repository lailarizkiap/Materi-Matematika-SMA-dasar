import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ExamAttempt, ExamMode, ExamPackage } from '../types/exam';
import { MathText } from './MathText';

interface ExamResultProps {
  examPackage: ExamPackage;
  attempt: ExamAttempt;
  onRetake: (mode: ExamMode) => void;
  onBackHome: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'flagged';
const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} min ${secs} sec`;
}

export const ExamResult: React.FC<ExamResultProps> = ({
  examPackage,
  attempt,
  onRetake,
  onBackHome,
}) => {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const isPassed = attempt.score >= examPackage.passingScore;

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, { topic: string; correct: number; total: number }>();
    examPackage.questions.forEach((q) => {
      const entry = map.get(q.topic) ?? { topic: q.topic, correct: 0, total: 0 };
      entry.total += 1;
      if (attempt.answers[q.id] === q.correctIndex) {
        entry.correct += 1;
      }
      map.set(q.topic, entry);
    });
    return Array.from(map.values()).sort((a, b) => a.correct / a.total - b.correct / b.total);
  }, [attempt.answers, examPackage.questions]);

  const filteredQuestions = useMemo(() => {
    return examPackage.questions.filter((q) => {
      const selected = attempt.answers[q.id];
      const isCorrect = selected === q.correctIndex;
      const isFlagged = attempt.flaggedIds.includes(q.id);

      if (filter === 'wrong') return !isCorrect;
      if (filter === 'correct') return isCorrect;
      if (filter === 'flagged') return isFlagged || selected === undefined;
      return true;
    });
  }, [attempt.answers, attempt.flaggedIds, examPackage.questions, filter]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Test Packs</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onRetake('latihan')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Practice Mode</span>
          </button>
          <button
            type="button"
            onClick={() => onRetake('tryout')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Simulation</span>
          </button>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {examPackage.category === 'matematika' ? 'High School Math Proficiency Test' : 'Pedagogical Competence Test'} ·{' '}
              {examPackage.isFoundation ? 'Foundation Pack (Easy)' : `Pack ${examPackage.packageNumber}`} ·{' '}
              {attempt.mode === 'tryout' ? 'Simulation Mode' : 'Practice Mode'}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {examPackage.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Duration: {formatDuration(attempt.durationSeconds)}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Passing Score: {examPackage.passingScore}</span>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-left md:text-right">
              <p className="text-xs font-medium text-slate-500">Final Score (Scale of 100)</p>
              <p className="text-4xl sm:text-5xl font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                {attempt.score.toFixed(1)}
              </p>
              <div className="mt-1.5">
                {isPassed ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Passed Threshold</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
                    <AlertCircle className="w-4 h-4" />
                    <span>Needs Further Review</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 pt-6">
          <div className="py-2 sm:pr-6">
            <p className="text-xs text-slate-500">Total Questions</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {attempt.totalQuestions}
            </p>
          </div>
          <div className="py-2 sm:px-6">
            <p className="text-xs text-slate-500">Correct Answers</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
              {attempt.correctCount}
            </p>
          </div>
          <div className="py-2 sm:px-6">
            <p className="text-xs text-slate-500">Wrong Answers</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-red-700">
              {attempt.wrongCount}
            </p>
          </div>
          <div className="py-2 sm:pl-6">
            <p className="text-xs text-slate-500">Unanswered</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-600">
              {attempt.unansweredCount}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Topic Mastery Breakdown</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Sorted from topics that need the most review to your strongest areas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {topicBreakdown.map((item) => {
            const pct = Math.round((item.correct / item.total) * 100);
            const barColor =
              pct >= 75 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-500' : 'bg-red-600';

            return (
              <div key={item.topic} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 truncate pr-3">{item.topic}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                    {item.correct}/{item.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Full Question Review</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Review every question along with its step-by-step solution.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            {(
              [
                { id: 'all', label: `All (${attempt.totalQuestions})` },
                { id: 'wrong', label: `Incorrect (${attempt.wrongCount + attempt.unansweredCount})` },
                { id: 'correct', label: `Correct (${attempt.correctCount})` },
                { id: 'flagged', label: `Flagged (${attempt.flaggedIds.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-sm text-slate-600">No questions match this filter.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredQuestions.map((q) => {
              const selected = attempt.answers[q.id];
              const isCorrect = selected === q.correctIndex;
              const isFlagged = attempt.flaggedIds.includes(q.id);

              return (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        Question {String(q.number).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                      {isFlagged && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>Flagged</span>
                          </span>
                        </>
                      )}
                    </div>

                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct</span>
                      </span>
                    ) : selected === undefined ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <AlertCircle className="w-4 h-4" />
                        <span>Unanswered</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                        <XCircle className="w-4 h-4" />
                        <span>Incorrect</span>
                      </span>
                    )}
                  </div>

                  <div className="py-4 text-[15px] sm:text-base leading-relaxed text-slate-900">
                    <MathText text={q.prompt} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                    {q.options.map((opt, idx) => {
                      const isKey = idx === q.correctIndex;
                      const isUserChoice = idx === selected;

                      let style = 'bg-slate-50/70 border-slate-200 text-slate-700';
                      if (isKey) {
                        style = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium';
                      } else if (isUserChoice && !isKey) {
                        style = 'bg-red-50 border-red-300 text-red-950';
                      }

                      return (
                        <div
                          key={idx}
                          className={`flex items-start gap-2.5 p-3 rounded-lg border text-sm ${style}`}
                        >
                          <span className="font-mono font-semibold text-xs pt-0.5 shrink-0">
                            {OPTION_LABELS[idx]}.
                          </span>
                          <span className="flex-1">
                            <MathText text={opt} />
                          </span>
                          {isKey && (
                            <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                              Key
                            </span>
                          )}
                          {isUserChoice && !isKey && (
                            <span className="text-[11px] font-semibold text-red-700 shrink-0">
                              Yours
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Explanation</p>
                    <div className="text-sm leading-relaxed text-slate-800">
                      <MathText text={q.explanation} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
