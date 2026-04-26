import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-dark border-t border-brand-blue/30 mt-auto py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center space-y-3 text-center">
           <div className="flex items-center space-x-2">
             <span className="text-xl">✨</span>
             <span className="font-bold text-lg text-brand-yellow">TẠO ẢNH VÀ VIDEO NHƯ Ý</span>
           </div>
           <p className="text-slate-500 text-sm">
             © {new Date().getFullYear()} TẠO ẢNH VÀ VIDEO NHƯ Ý.
           </p>
            <div className="flex flex-col items-center space-y-2">
              <a 
                href="https://zalo.me/0983027581" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-brand-yellow hover:text-yellow-300 text-sm font-medium transition-colors"
              >
                Liên hệ: Lê Thanh Huy, zalo: 0983027581
              </a>
              <a 
                href="https://edu247.com.vn/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-brand-yellow hover:text-yellow-300 text-sm font-medium transition-colors"
              >
                Link nhận quà: https://edu247.com.vn/
              </a>
            </div>
        </div>
      </div>
    </footer>
  );
};