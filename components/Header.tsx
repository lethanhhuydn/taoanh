import React from 'react';

interface HeaderProps {
  onStartTour?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onStartTour }) => {
  return (
    <header className="bg-brand-panel/90 backdrop-blur-md border-b border-brand-blue sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <span className="text-2xl mr-2">✨</span>
            <span className="font-bold text-xl tracking-tight text-brand-yellow">
              TẠO ẢNH VÀ VIDEO NHƯ Ý
            </span>
          </div>
          <nav className="flex space-x-4 items-center">
             <button
               onClick={onStartTour}
               className="hidden sm:flex items-center space-x-1 bg-brand-blue/30 hover:bg-brand-blue/50 text-brand-yellow px-3 py-1.5 rounded-full border border-brand-yellow/30 transition-all text-sm font-medium animate-pulse hover:animate-none"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
               <span>Hướng dẫn</span>
             </button>
          </nav>
        </div>
      </div>
    </header>
  );
};