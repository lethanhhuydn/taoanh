import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { Result } from '../types';

interface ResultPanelProps {
  isLoading: boolean;
  activeResult: Result | null;
  history: Result[];
  setActiveResult: (result: Result) => void;
  onRegenerate: () => void;
}

export const ResultPanel: React.FC<ResultPanelProps> = ({
  isLoading,
  activeResult,
  history,
  setActiveResult,
  onRegenerate
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [isVideoMode, setIsVideoMode] = useState(false);
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);

  // Reset video mode when active result changes
  useEffect(() => {
    setIsVideoMode(false);
    setIsVideoGenerating(false);
  }, [activeResult]);

  // Close modal on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPreview(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const handleGenerateVideo = () => {
    if (!activeResult || isVideoGenerating) return;
    
    setIsVideoGenerating(true);
    // Simulate generation time
    setTimeout(() => {
      setIsVideoGenerating(false);
      setIsVideoMode(true);
    }, 2000);
  };

  const handleDownload = (format: 'png' | 'jpg') => {
    if (!activeResult) return;
    
    const filename = `Lê Thanh Huy AI - ${activeResult.id}.${format}`;
    const link = document.createElement('a');
    link.download = filename;

    if (format === 'png') {
      link.href = activeResult.imageDataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const img = new Image();
      img.src = activeResult.imageDataUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF'; 
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
          
          link.href = canvas.toDataURL('image/jpeg', 0.95);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      };
    }
  };

  return (
    <>
      <div className="bg-brand-panel rounded-2xl p-6 border border-brand-blue shadow-xl h-full flex flex-col">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center font-serif">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-brand-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          3. TÁC PHẨM CỦA BẠN
        </h2>

        <div className="flex-grow flex flex-col">
          {/* Main Display Area */}
          <div className="relative w-full bg-brand-dark rounded-xl overflow-hidden border border-brand-blue/50 flex items-center justify-center min-h-[400px] group">
            {isLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 bg-brand-dark/80 z-10">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-brand-blue border-t-brand-yellow rounded-full animate-spin"></div>
                  <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-white/20 rounded-full animate-spin" style={{ animationDuration: '1s' }}></div>
                </div>
                <p className="text-brand-yellow font-medium animate-pulse">Đang kiến tạo tác phẩm...</p>
              </div>
            ) : activeResult ? (
              <>
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                  {isVideoMode ? (
                    <motion.img 
                      key={`video-${activeResult.id}`}
                      src={activeResult.imageDataUrl} 
                      alt="Dynamic Video Preview" 
                      className="max-w-full max-h-[600px] object-contain shadow-2xl"
                      initial={{ scale: 1, x: 0, y: 0 }}
                      animate={{ 
                        scale: [1, 1.1, 1.05, 1.15, 1],
                        x: [0, 10, -10, 5, 0],
                        y: [0, -5, 5, -10, 0]
                      }}
                      transition={{ 
                        duration: 10, 
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  ) : (
                    <img 
                      src={activeResult.imageDataUrl} 
                      alt="Generated Result" 
                      className="max-w-full max-h-[600px] object-contain shadow-2xl transition-transform duration-300"
                    />
                  )}
                  
                  {isVideoGenerating && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                      <div className="w-12 h-12 border-4 border-brand-yellow border-t-transparent rounded-full animate-spin mb-3"></div>
                      <p className="text-white text-sm font-medium">Đang tạo hiệu ứng động...</p>
                    </div>
                  )}
                </div>
                
                {/* Action Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-4 z-10">
                  {/* Zoom Button */}
                  <button 
                    onClick={() => setShowPreview(true)}
                    className="transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white p-3 rounded-full shadow-lg border border-white/30"
                    title="Xem phóng to"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                  </button>

                  {/* Download Options */}
                  <div className="flex gap-3 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75">
                    <button 
                      onClick={() => handleDownload('png')}
                      className="flex items-center space-x-2 bg-brand-yellow text-brand-dark px-4 py-2 rounded-lg font-bold shadow-lg hover:bg-yellow-300 active:scale-95 transition-transform"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>PNG</span>
                    </button>
                    <button 
                      onClick={() => handleDownload('jpg')}
                      className="flex items-center space-x-2 bg-white text-brand-dark px-4 py-2 rounded-lg font-bold shadow-lg hover:bg-gray-200 active:scale-95 transition-transform"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>JPG</span>
                    </button>
                  </div>
                </div>

                {/* Video Toggle Badge */}
                {isVideoMode && (
                  <div className="absolute top-4 right-4 bg-brand-yellow text-brand-dark px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest animate-pulse z-20">
                    Video Mode
                  </div>
                )}
              </>
            ) : (
               <div className="text-center p-8 text-slate-500">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 opacity-50 text-brand-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                 </svg>
                 <p className="font-serif italic">Chưa có tác phẩm nào được khởi tạo.</p>
                 <p className="text-sm mt-2">Hãy tải ảnh và nhập ý tưởng để bắt đầu hành trình sáng tạo.</p>
               </div>
            )}
          </div>

          {/* Video Generation Button */}
          {activeResult && !isLoading && (
            <div className="mt-4 flex justify-center">
              <button
                onClick={handleGenerateVideo}
                disabled={isVideoGenerating || isVideoMode}
                className={`
                  flex items-center space-x-2 px-6 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg
                  ${isVideoMode 
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30 cursor-default' 
                    : isVideoGenerating
                    ? 'bg-brand-blue/50 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-brand-blue to-indigo-900 text-white hover:shadow-brand-blue/40 hover:scale-105 active:scale-95 border border-brand-blue'
                  }
                `}
              >
                {isVideoGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Đang xử lý...</span>
                  </>
                ) : isVideoMode ? (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span>Đã tạo Video Động</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span>Tạo Video Động (Cinematic)</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* History / Thumbnails */}
          {history.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-[0.2em]">Bộ sưu tập gần đây</h3>
              <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
                {history.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => setActiveResult(result)}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${activeResult?.id === result.id ? 'border-brand-yellow ring-4 ring-brand-yellow/10' : 'border-brand-blue/30 hover:border-brand-yellow/50'}`}
                  >
                    <img src={result.imageDataUrl} className="w-full h-full object-cover" alt="thumbnail" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full Screen Preview Modal */}
      <AnimatePresence>
        {showPreview && activeResult && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowPreview(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-7xl max-h-screen w-full flex items-center justify-center"
            >
               <img 
                 src={activeResult.imageDataUrl} 
                 alt="Full Screen Preview" 
                 className="max-h-[90vh] max-w-full object-contain shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm"
                 onClick={(e) => e.stopPropagation()}
               />
               
               {/* Close Button */}
               <button 
                 onClick={() => setShowPreview(false)}
                 className="absolute -top-12 right-0 sm:top-4 sm:right-4 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors border border-white/20"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                 </svg>
               </button>

               {/* Modal Action Buttons (Bottom) */}
               <div 
                 className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4"
                 onClick={(e) => e.stopPropagation()}
               >
                  <button 
                    onClick={() => handleDownload('png')}
                    className="bg-brand-yellow hover:bg-yellow-400 text-brand-dark px-8 py-2.5 rounded-full font-bold shadow-xl transition-transform hover:scale-105 active:scale-95"
                  >
                    Tải PNG
                  </button>
                  <button 
                    onClick={() => handleDownload('jpg')}
                    className="bg-white hover:bg-gray-200 text-brand-dark px-8 py-2.5 rounded-full font-bold shadow-xl transition-transform hover:scale-105 active:scale-95"
                  >
                    Tải JPG
                  </button>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};