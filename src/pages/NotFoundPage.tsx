import React from 'react';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  return (
    <div className="min-h-screen smart-canvas-bg relative flex items-center justify-center p-6">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />
      <div className="smart-card relative z-10 max-w-md w-full p-8 text-center">
        <div className="text-5xl font-bold font-mono text-[#7C3AED] dark:text-[#A855F7] tabular-nums">
          404
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#141126] dark:text-[#F8F7FF]">
          გვერდი ვერ მოიძებნა
        </h1>
        <p className="mt-2 text-sm text-[#5B5370] dark:text-[#A9A3BD]">
          მოთხოვნილი მისამართი არ არსებობს ან გადატანილია სხვა სექციაში.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-6 min-h-[44px] px-5 py-2.5 rounded-lg smart-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>მთავარზე დაბრუნება</span>
        </button>
      </div>
    </div>
  );
};
