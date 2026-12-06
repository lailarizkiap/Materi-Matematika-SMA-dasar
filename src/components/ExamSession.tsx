import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { ExamAttempt, ExamMode, ExamPackage } from '../types/exam';
import { MathText } from './MathText';

interface ExamSessionProps {
  examPackage: ExamPackage;
  mode: ExamMode;
  onFinish: (attempt: ExamAttempt) => void;
  onExit: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamSession: React.FC<ExamSessionProps> = ({
  examPackage,
  mode,
  onFinish,
  onExit,
}) => {
  const totalSecondsAllocated = examPackage.durationMinutes * 60;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [instantFeedback, setInstantFeedback] = useState<boolean>(mode === 'latihan');
  const [remainingSeconds, setRemainingSeconds] = useState(totalSecondsAllocated);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const questions = examPackage.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flaggedIds.length;
  const unansweredCount = questions.length - answeredCount;

  const submitExam = useCallback(() => {
    let correctCount = 0;
    let wrongCount = 0;
    questions.forEach((q) => {
      const selected = answers[q.id];
      if (selected !== undefined) {
        if (selected === q.correctIndex) {
          correctCount += 1;
        } else {
          wrongCount += 1;
        }
      }
    });
    const emptyCount = questions.length - correctCount - wrongCount;
    const score = Math.round((correctCount / questions.length) * 1000) / 10;

    const attempt: ExamAttempt = {
      id: `${examPackage.id}-${Date.now()}`,
      packageId: examPackage.id,
      packageTitle: `${examPackage.category === 'matematika' ? 'Math' : 'Pedagogy'} ${
        examPackage.isFoundation ? 'Foundation Pack (Easy)' : `Pack ${examPackage.packageNumber}`
      }: ${examPackage.title}`,
      category: examPackage.category,
      mode,
      completedAt: new Date().toISOString(),
      durationSeconds: mode === 'tryout' ? totalSecondsAllocated - remainingSeconds : elapsedSeconds,
      totalQuestions: questions.length,
      correctCount,
      wrongCount,
      unansweredCount: emptyCount,
      score,
      answers,
      flaggedIds,
    };

    onFinish(attempt);
  }, [
    answers,
    elapsedSeconds,
    examPackage,
    flaggedIds,
    mode,
    onFinish,
    questions,
    remainingSeconds,
    totalSecondsAllocated,
  ]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (mode === 'tryout') {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            window.clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      } else {
        setElapsedSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [mode]);

  useEffect(() => {
    if (mode === 'tryout' && remainingSeconds === 0) {
      submitExam();
    }
  }, [mode, remainingSeconds, submitExam]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (checkedIds[currentQuestion.id]) {
        return;
      }
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: optionIndex,
      }));
      if (instantFeedback) {
        setCheckedIds((prev) => ({
          ...prev,
          [currentQuestion.id]: true,
        }));
      }
    },
    [checkedIds, currentQuestion.id, instantFeedback]
  );

  const handleClearOption = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
    setCheckedIds((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleToggleFlag = () => {
    setFlaggedIds((prev) =>
      prev.includes(currentQuestion.id)
        ? prev.filter((id) => id !== currentQuestion.id)
        : [...prev, currentQuestion.id]
    );
  };

  const handleCheckAnswer = () => {
    if (answers[currentQuestion.id] === undefined) return;
    setCheckedIds((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  const handleToggleInstantFeedback = () => {
    setInstantFeedback((prev) => {
      const next = !prev;
      if (next && answers[currentQuestion.id] !== undefined) {
        setCheckedIds((c) => ({ ...c, [currentQuestion.id]: true }));
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal || showExitModal) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toUpperCase();
      const optionIdx = OPTION_LABELS.indexOf(key as (typeof OPTION_LABELS)[number]);
      if (optionIdx !== -1) {
        handleSelectOption(optionIdx);
        return;
      }
      if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, handleSelectOption, questions.length, showExitModal, showSubmitModal]);

  const isLowTime = mode === 'tryout' && remainingSeconds <= 300;
  const selectedAnswer = answers[currentQuestion.id];
  const isFlagged = flaggedIds.includes(currentQuestion.id);
  const isChecked =
    Boolean(checkedIds[currentQuestion.id]) ||
    (instantFeedback && selectedAnswer !== undefined);
  const isCorrect = isChecked && selectedAnswer === currentQuestion.correctIndex;

  const categoryLabel = useMemo(
    () => (examPackage.category === 'matematika' ? 'High School Math Proficiency' : 'Pedagogical Competence'),
    [examPackage.category]
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-2.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Exit</span>
            </button>
            <div className="hidden sm:block h-5 w-px bg-slate-200 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {categoryLabel} ·{' '}
                {examPackage.isFoundation
                  ? 'Foundation Pack (Easy)'
                  : `Pack ${examPackage.packageNumber}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                isLowTime
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>
                {mode === 'tryout' ? formatTimer(remainingSeconds) : formatTimer(elapsedSeconds)}
              </span>
              {isLowTime && <span className="hidden sm:inline font-sans text-xs">(Low Time)</span>}
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  Question {String(currentQuestion.number).padStart(2, '0')} / {questions.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.topic}</span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.difficulty} Level</span>
                <span aria-hidden="true">·</span>
                <span>{instantFeedback ? 'Instant Feedback' : 'Closed Simulation'}</span>
              </div>

              <button
                type="button"
                onClick={handleToggleFlag}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-50 border-amber-300 text-amber-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isFlagged ? 'Flagged for Review' : 'Flag Question'}</span>
              </button>
            </div>

            <div className="py-6 text-base sm:text-[17px] leading-relaxed text-slate-900">
              <MathText text={currentQuestion.prompt} />
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
              {currentQuestion.options.map((optionText, idx) => {
                const isSelected = selectedAnswer === idx;
                const isOptionCorrect = idx === currentQuestion.correctIndex;

                let containerStyle =
                  'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800';
                let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';

                if (isChecked) {
                  if (isOptionCorrect) {
                    containerStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950';
                    badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (isSelected && !isOptionCorrect) {
                    containerStyle = 'bg-red-50 border-red-300 text-red-950';
                    badgeStyle = 'bg-red-600 text-white border-red-600';
                  } else {
                    containerStyle = 'bg-white border-slate-200 text-slate-500 opacity-75';
                  }
                } else if (isSelected) {
                  containerStyle = 'bg-blue-50/70 border-blue-700 text-slate-900';
                  badgeStyle = 'bg-blue-700 text-white border-blue-700';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isChecked}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${containerStyle}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className="flex-1 text-sm sm:text-[15px] leading-relaxed pt-0.5">
                      <MathText text={optionText} />
                    </span>
                    {isChecked && isOptionCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0 pt-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correct Answer</span>
                      </span>
                    )}
                    {isChecked && isSelected && !isOptionCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0 pt-1">
                        <XCircle className="w-4 h-4" />
                        <span>Your Choice</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {!instantFeedback && !isChecked && selectedAnswer !== undefined && (
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Want to reveal the answer key and explanation for this question now?
                </p>
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Show Answer & Explanation</span>
                </button>
              </div>
            )}

            {isChecked && (
              <div className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Correct! Your answer ({OPTION_LABELS[currentQuestion.correctIndex]}) is right
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-red-700">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>
                        Not quite — The correct answer is option{' '}
                        {OPTION_LABELS[currentQuestion.correctIndex]}
                      </span>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleClearOption}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Question</span>
                  </button>
                </div>

                <div className="text-sm text-slate-900 bg-white border border-slate-200 rounded-lg p-3.5">
                  <span className="font-semibold text-emerald-700">
                    Answer Key ({OPTION_LABELS[currentQuestion.correctIndex]}):{' '}
                  </span>
                  <MathText text={currentQuestion.options[currentQuestion.correctIndex]} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-600 mb-1.5">
                    Detailed Step-by-Step Explanation
                  </p>
                  <div className="text-sm leading-relaxed text-slate-800">
                    <MathText text={currentQuestion.explanation} />
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {selectedAnswer !== undefined && !isChecked && (
                  <button
                    type="button"
                    onClick={handleClearOption}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Finish & Score</span>
                </button>
              )}
            </div>
          </section>

          <aside className="bg-white border border-slate-200 rounded-xl p-5 lg:sticky lg:top-24 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-900">Question Navigator</h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {answeredCount}/{questions.length} Answered
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-700">
                Instant feedback on answer
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={instantFeedback}
                onClick={handleToggleInstantFeedback}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  instantFeedback ? 'bg-blue-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    instantFeedback ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 py-1">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const hasAnswer = answers[q.id] !== undefined;
                const isQFlagged = flaggedIds.includes(q.id);
                const isQChecked =
                  Boolean(checkedIds[q.id]) || (instantFeedback && hasAnswer);
                const isQCorrect = isQChecked && answers[q.id] === q.correctIndex;

                let cellClass = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                if (isQChecked) {
                  cellClass = isQCorrect
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-red-600 border-red-600 text-white';
                } else if (isQFlagged) {
                  cellClass = 'bg-amber-100 border-amber-400 text-amber-900';
                } else if (hasAnswer) {
                  cellClass = 'bg-blue-700 border-blue-700 text-white';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Question ${q.number}`}
                    className={`h-10 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer relative ${cellClass} ${
                      isCurrent ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-blue-700 inline-block" />
                  <span>Answered</span>
                </span>
                <span className="font-mono tabular-nums">{answeredCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" />
                  <span>Flagged</span>
                </span>
                <span className="font-mono tabular-nums">{flaggedCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" />
                  <span>Unanswered</span>
                </span>
                <span className="font-mono tabular-nums">{unansweredCount}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Finish & View Score
            </button>
          </aside>
        </div>
      </main>

      {showSubmitModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-slate-900">Submit Answers Now?</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  You have answered <strong className="font-semibold text-slate-900">{answeredCount}</strong> of{' '}
                  <strong className="font-semibold text-slate-900">{questions.length}</strong> questions
                  {unansweredCount > 0 ? ` (${unansweredCount} unanswered)` : ''}
                  {flaggedCount > 0 ? ` and ${flaggedCount} flagged for review` : ''}.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Keep Working
              </button>
              <button
                type="button"
                onClick={submitExam}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {showExitModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-lg">
            <h3 className="text-base font-semibold text-slate-900">Exit Practice Session?</h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Your progress in this session will not be saved if you exit before submitting.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Continue Session
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Exit Without Saving
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
