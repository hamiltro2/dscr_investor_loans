'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getAIResponse } from '@/lib/ai';
import { PropertyDetail } from '@/types/attom';
import { InvestmentMetrics } from '@/types/investment';
import LoadingPulse from '@/components/LoadingPulse';
import { XMarkIcon, AIDealDeskEmblem } from '@/components/icons';

// Import PropertyAnalysis but don't render it for now
// import PropertyAnalysis from '@/components/PropertyAnalysis';

// Import components with no SSR but don't render them for now
const PropertySearch = dynamic(() => import('@/components/PropertySearch'), {
  ssr: false,
});

const PropertyDetails = dynamic(() => import('@/components/PropertyDetails'), {
  ssr: false,
});

interface SearchResult {
  property: PropertyDetail;
  investmentMetrics: InvestmentMetrics;
}

// Move example questions outside component to prevent re-renders
const exampleQuestions = [
  "What are the key factors to consider when evaluating a DSCR loan for a rental property?",
  "How do I calculate the potential ROI for a fix-and-flip investment?",
  "What's the optimal debt service coverage ratio for a multifamily property?",
  "How do market conditions affect cap rates in different real estate sectors?",
  "What are the advantages of DSCR loans compared to conventional mortgages?",
  "How should I analyze the risk-reward ratio for different investment properties?",
  "What are the best strategies for building a diversified real estate portfolio?",
  "How do I evaluate the potential for value-add opportunities in properties?",
  "What factors should I consider when analyzing different rental markets?",
  "How do I determine the right leverage ratio for my investment properties?",
  "What are the key metrics for evaluating commercial real estate investments?",
  "How do I assess the impact of location on long-term property appreciation?",
  "What strategies can I use to maximize rental income from my properties?",
  "How should I evaluate property management costs in different markets?",
  "What are the best practices for scaling a real estate investment business?",
  "How do I analyze the potential tax benefits of real estate investments?",
  "What factors influence the success of short-term rental investments?",
  "How do I evaluate potential renovation costs for investment properties?"
];

const QUESTIONS_PER_PAGE = 3;

export default function InvestorAnalysisPage() {
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<{ text: string; provider: 'deepseek' | 'openai' } | null>(null);
  const [isAskingQuestion, setIsAskingQuestion] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Calculate pagination
  const totalPages = Math.ceil(exampleQuestions.length / QUESTIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * QUESTIONS_PER_PAGE;
  const currentQuestions = exampleQuestions.slice(startIndex, startIndex + QUESTIONS_PER_PAGE);

  const handlePropertySelect = (result: SearchResult) => {
    setSearchResult(result);
    setError(null);
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) return;

    setIsAskingQuestion(true);
    setError(null);

    try {
      const response = await fetch('/api/ask-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          propertyData: searchResult,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get answer');
      }

      const data = await response.json();
      setAnswer({
        text: data.answer,
        provider: data.provider
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get answer');
    } finally {
      setIsAskingQuestion(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isAskingQuestion && question.trim()) {
      e.preventDefault();
      handleAskQuestion();
    }
  };

  const handleCloseAnswer = () => {
    setAnswer(null);
  };

  return (
    <main className="min-h-screen bg-[#060B16]">
      {/* Band 1 (Dark Obsidian Hero) */}
      <section className="relative overflow-hidden border-b border-white/[0.08] py-14 sm:py-16 bg-[#060B16]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.2),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.12),_transparent_55%)] pointer-events-none" />
        <div className="container relative mx-auto px-4 max-w-5xl">
          <div className="text-center flex flex-col items-center">
            <AIDealDeskEmblem className="w-16 h-16 mb-5 drop-shadow-[0_14px_30px_rgba(99,102,241,0.3)]" />
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-xs font-mono font-semibold text-cyan-300 uppercase tracking-wider mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              AI Deal Desk • Instant Underwriting Q&amp;A
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              Real Estate Investor AI Query
            </h1>
            <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
              Ask any real estate investment question. Get instant answers about property analysis, DSCR loans, rental strategies, and financing metrics.
            </p>
          </div>
        </div>
      </section>

      {/* Band 2 (Crisp Porcelain White Light Mode Interactive Workspace) */}
      <section className="py-14 sm:py-16 pb-28 bg-[#F8FAFC] text-slate-900">
        <div className="container mx-auto px-4 max-w-5xl space-y-8">
          {/* Ask a Question Card */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-9 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.12)]">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-5">
              Ask an Investment Question
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="question" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Your Question
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    id="question"
                    className="w-full rounded-xl bg-slate-50 hover:bg-white border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-600 focus:bg-white px-4 py-3 text-base transition-all"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask about real estate investing, DSCR loans, or property analysis..."
                    onKeyDown={handleKeyDown}
                    suppressHydrationWarning
                  />
                  <button
                    type="button"
                    onClick={handleAskQuestion}
                    disabled={isAskingQuestion || !question.trim()}
                    className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white font-display font-bold text-base shadow-[0_12px_28px_-8px_rgba(37,99,235,0.5)] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap transition-all cursor-pointer"
                  >
                    {isAskingQuestion ? 'Analyzing...' : 'Ask Question'}
                  </button>
                </div>
              </div>

              {isAskingQuestion && <LoadingPulse />}

              {answer && (
                <div className="bg-blue-50/70 rounded-2xl p-6 sm:p-7 mt-4 animate-fade-in border border-blue-200 relative">
                  <button
                    onClick={handleCloseAnswer}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 focus:outline-none cursor-pointer"
                    aria-label="Close answer"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700 mb-3">
                    AI Deal Desk Response
                  </div>
                  <div
                    className="text-slate-800 max-w-none font-sans leading-relaxed text-base prose prose-slate"
                    dangerouslySetInnerHTML={{ __html: answer.text }}
                  />
                </div>
              )}

              {/* Example Questions */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Popular Investor Questions
                </h3>
                <div className="space-y-2.5">
                  {currentQuestions.map((q, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setQuestion(q)}
                      className="w-full text-left p-4 bg-slate-50 hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all cursor-pointer"
                      suppressHydrationWarning
                    >
                      <p className="text-slate-800 font-medium text-sm sm:text-base">{q}</p>
                    </button>
                  ))}
                </div>
                {/* Pagination */}
                <div className="flex justify-center gap-2 mt-5">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentPage(i + 1)}
                      className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                        currentPage === i + 1
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      suppressHydrationWarning
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Property Details and Analysis */}
          {searchResult && (
            <div className="space-y-8">
              <PropertyDetails property={searchResult.property} investmentMetrics={searchResult.investmentMetrics} />
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 font-medium">
              <p>{error}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
