import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, X } from 'lucide-react';
import { examPackages } from './data/packages';
import { ExamAttempt, ExamMode, ExamPackage } from './types/exam';
import { ActiveTab, Header } from './components/Header';
import { PackageCard } from './components/PackageCard';
import { ExamSession } from './components/ExamSession';
import { ExamResult } from './components/ExamResult';
import { HistoryView } from './components/HistoryView';

const STORAGE_KEY = 'matematikajar_attempts_v1';

function loadAttempts(): ExamAttempt[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'matematika' | 'pedagogik'>('all');
  const [attempts, setAttempts] = useState<ExamAttempt[]>(loadAttempts);
  const [activeSession, setActiveSession] = useState<{
    pkg: ExamPackage;
    mode: ExamMode;
  } | null>(null);
  const [reviewState, setReviewState] = useState<{
    pkg: ExamPackage;
    attempt: ExamAttempt;
  } | null>(null);
  const [showQuickLaunch, setShowQuickLaunch] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
    } catch {
      // Ignore storage quota errors
    }
  }, [attempts]);

  const bestAttemptByPackage = useMemo(() => {
    const map = new Map<string, ExamAttempt>();
    attempts.forEach((a) => {
      const existing = map.get(a.packageId);
      if (!existing || a.score > existing.score) {
        map.set(a.packageId, a);
      }
    });
    return map;
  }, [attempts]);

  const foundationPackages = useMemo(
    () => examPackages.filter((p) => p.isFoundation),
    []
  );
  const mathPackages = useMemo(
    () => examPackages.filter((p) => !p.isFoundation && p.category === 'matematika'),
    []
  );
  const pedagogikPackages = useMemo(
    () => examPackages.filter((p) => !p.isFoundation && p.category === 'pedagogik'),
    []
  );
  const allMathTabPackages = useMemo(
    () => examPackages.filter((p) => p.category === 'matematika'),
    []
  );
  const allPedagogikTabPackages = useMemo(
    () => examPackages.filter((p) => p.category === 'pedagogik'),
    []
  );

  const nextRecommendedPackage = useMemo(() => {
    return examPackages.find((p) => !bestAttemptByPackage.has(p.id)) ?? examPackages[0];
  }, [bestAttemptByPackage]);

  const handleNavigate = (tab: ActiveTab) => {
    setReviewState(null);
    setActiveTab(tab);
    if (tab === 'matematika') setCategoryFilter('matematika');
    if (tab === 'pedagogik') setCategoryFilter('pedagogik');
    if (tab === 'beranda') setCategoryFilter('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (pkg: ExamPackage, mode: ExamMode) => {
    setShowQuickLaunch(false);
    setReviewState(null);
    setActiveSession({ pkg, mode });
    window.scrollTo({ top: 0 });
  };

  const handleFinishExam = (attempt: ExamAttempt) => {
    if (!activeSession) return;
    setAttempts((prev) => [attempt, ...prev]);
    setReviewState({ pkg: activeSession.pkg, attempt });
    setActiveSession(null);
    window.scrollTo({ top: 0 });
  };

  const handleReviewHistoryAttempt = (attempt: ExamAttempt) => {
    const pkg = examPackages.find((p) => p.id === attempt.packageId);
    if (!pkg) return;
    setReviewState({ pkg, attempt });
    window.scrollTo({ top: 0 });
  };

  if (activeSession) {
    return (
      <ExamSession
        examPackage={activeSession.pkg}
        mode={activeSession.mode}
        onFinish={handleFinishExam}
        onExit={() => setActiveSession(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onQuickStart={() => setShowQuickLaunch(true)}
      />

      <main className="flex-1">
        {reviewState ? (
          <ExamResult
            examPackage={reviewState.pkg}
            attempt={reviewState.attempt}
            onRetake={(mode) => handleStartExam(reviewState.pkg, mode)}
            onBackHome={() => {
              setReviewState(null);
              window.scrollTo({ top: 0 });
            }}
          />
        ) : activeTab === 'riwayat' ? (
          <HistoryView
            attempts={attempts}
            packages={examPackages}
            onReviewAttempt={handleReviewHistoryAttempt}
            onClearHistory={() => setAttempts([])}
            onExplorePackages={() => handleNavigate('beranda')}
          />
        ) : (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
            {activeTab === 'beranda' && (
              <section className="space-y-8">
                <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
                  <p className="text-xs sm:text-sm font-medium text-blue-700">
                    High School Math Teacher Selection Prep · Content Mastery & Pedagogy
                  </p>
                  <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-900 leading-[1.15] max-w-3xl [text-wrap:balance]">
                    Structured Practice for High School Mathematics & Pedagogy Exams
                  </h1>
                  <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-slate-600 max-w-2xl">
                    Start with the <strong>Foundation Packs (Easy Level)</strong> as a warm-up before tackling 5 high school mathematics proficiency packs (30 questions each) and 3 pedagogical competence packs (20 questions each). Selecting an answer in practice mode immediately reveals the correct key and a detailed step-by-step explanation.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleStartExam(nextRecommendedPackage, 'latihan')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {nextRecommendedPackage.isFoundation
                          ? `Start ${
                              nextRecommendedPackage.category === 'matematika' ? 'Math' : 'Pedagogy'
                            } Foundation Pack (Easy)`
                          : `Start ${
                              nextRecommendedPackage.category === 'matematika' ? 'Math' : 'Pedagogy'
                            } Pack ${nextRecommendedPackage.packageNumber}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartExam(nextRecommendedPackage, 'tryout')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Timed Simulation Mode</span>
                    </button>
                  </div>

                  <div className="mt-8 pt-7 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-slate-200">
                    <div className="md:pr-6">
                      <p className="text-xs text-slate-500">Foundation Packs (Easy)</p>
                      <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                        2 Packs · 35 Qs
                      </p>
                    </div>
                    <div className="md:px-6">
                      <p className="text-xs text-slate-500">Math Proficiency Tests</p>
                      <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                        5 Packs · 150 Qs
                      </p>
                    </div>
                    <div className="md:px-6">
                      <p className="text-xs text-slate-500">Pedagogy Competence</p>
                      <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                        3 Packs · 60 Qs
                      </p>
                    </div>
                    <div className="md:pl-6">
                      <p className="text-xs text-slate-500">Completed Progress</p>
                      <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-blue-700">
                        {bestAttemptByPackage.size} / {examPackages.length} Packs
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                    {activeTab === 'matematika'
                      ? 'High School Math Proficiency Packs (Foundation + 5 Main Packs)'
                      : activeTab === 'pedagogik'
                      ? 'Pedagogical Competence Packs (Foundation + 3 Main Packs)'
                      : 'Complete Practice & Simulation Catalog'}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose <strong>Practice & Review</strong> to immediately see the correct answer and detailed explanation as you answer, or <strong>Exam Simulation</strong> for timed practice.
                  </p>
                </div>

                {activeTab === 'beranda' && (
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
                    {(
                      [
                        { id: 'all', label: 'All (10)' },
                        { id: 'matematika', label: 'Math (6)' },
                        { id: 'pedagogik', label: 'Pedagogy (4)' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCategoryFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === tab.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {activeTab === 'beranda' && categoryFilter === 'all' && (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
                    <h3 className="text-base font-semibold text-slate-900">
                      Stage 1 · Foundation Warm-Up Packs (Easy Level & Detailed Solutions)
                    </h3>
                    <span className="text-xs font-mono text-slate-500 tabular-nums">
                      2 Packs · 35 Questions
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {foundationPackages.map((pkg) => (
                      <PackageCard
                        key={pkg.id}
                        examPackage={pkg}
                        bestAttempt={bestAttemptByPackage.get(pkg.id)}
                        onStart={handleStartExam}
                      />
                    ))}
                  </div>
                </div>
              )}

              {(categoryFilter === 'all' || categoryFilter === 'matematika') && (
                <div className="space-y-4">
                  {activeTab === 'beranda' && categoryFilter === 'all' && (
                    <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="text-base font-semibold text-slate-900">
                        Part A · High School Mathematics Proficiency Tests
                      </h3>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        5 Packs × 30 Questions
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(activeTab === 'matematika' || categoryFilter === 'matematika'
                      ? allMathTabPackages
                      : mathPackages
                    ).map((pkg) => (
                      <PackageCard
                        key={pkg.id}
                        examPackage={pkg}
                        bestAttempt={bestAttemptByPackage.get(pkg.id)}
                        onStart={handleStartExam}
                      />
                    ))}
                  </div>
                </div>
              )}

              {(categoryFilter === 'all' || categoryFilter === 'pedagogik') && (
                <div className="space-y-4 pt-2">
                  {activeTab === 'beranda' && categoryFilter === 'all' && (
                    <div className="flex items-baseline justify-between border-b border-slate-200 pb-2.5">
                      <h3 className="text-base font-semibold text-slate-900">
                        Part B · High School Teacher Pedagogical Competence Tests
                      </h3>
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        3 Packs × 20 Questions
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {(activeTab === 'pedagogik' || categoryFilter === 'pedagogik'
                      ? allPedagogikTabPackages
                      : pedagogikPackages
                    ).map((pkg) => (
                      <PackageCard
                        key={pkg.id}
                        examPackage={pkg}
                        bestAttempt={bestAttemptByPackage.get(pkg.id)}
                        onStart={handleStartExam}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>MatematikAjar — High School Math Teacher Selection Question Bank (245 Questions & Solutions)</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('matematika')}
              className="hover:text-slate-900 cursor-pointer"
            >
              5 Math Packs
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('pedagogik')}
              className="hover:text-slate-900 cursor-pointer"
            >
              3 Pedagogy Packs
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('riwayat')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Score History
            </button>
          </div>
        </div>
      </footer>

      {showQuickLaunch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Select a Tryout Package</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick any package below to start a timed simulation or instant-feedback practice session.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickLaunch(false)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {examPackages.map((pkg) => {
                const best = bestAttemptByPackage.get(pkg.id);
                return (
                  <div
                    key={pkg.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {pkg.category === 'matematika' ? 'Math' : 'Pedagogy'} ·{' '}
                          {pkg.isFoundation ? 'Foundation Pack (Easy)' : `Pack ${pkg.packageNumber}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{pkg.questions.length} Qs</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3 h-3" />
                          {pkg.durationMinutes}m
                        </span>
                        {best && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3 h-3" />
                              Score {best.score.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                        {pkg.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartExam(pkg, 'latihan')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Practice & Review
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartExam(pkg, 'tryout')}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Simulate
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
