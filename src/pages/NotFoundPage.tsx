import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ConstellationBackdrop, LostPageIllustration } from '../components/DesignPrimitives';

export const NotFoundPage: React.FC<{ onGoHome: () => void }> = ({ onGoHome }) => {
  return (
    <div className="min-h-screen smart-canvas-bg relative flex items-center justify-center p-6">
      <div className="pointer-events-none fixed inset-0 smart-canvas-grid" aria-hidden="true" />
      <ConstellationBackdrop />
      <div className="smart-card relative z-10 max-w-md w-full p-8 text-center">
        <LostPageIllustration />
        <div className="text-6xl font-extrabold font-mono smart-gradient-text tabular-nums">
          404
        </div>
        <div className="smart-horizon-bar w-16 mx-auto my-4" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-[#140D2A] dark:text-[#F8F7FF]">
          გვერდი ვერ მოიძებნა
        </h1>
        <p className="mt-2 text-sm text-[#5B5175] dark:text-[#A89EC4]">
          მოთხოვნილი მისამართი არ არსებობს ან გადატანილია სხვა სექციაში.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-6 min-h-[44px] px-6 py-2.5 rounded-full smart-btn-primary text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>მთავარზე დაბრუნება</span>
        </button>
      </div>
    </div>
  );
};
