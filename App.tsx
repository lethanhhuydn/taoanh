import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { InputPanel } from './components/InputPanel';
import { ResultPanel } from './components/ResultPanel';
import { Toast } from './components/Toast';
import { ChatBot } from './components/ChatBot';
import { generateEditedImage, testConnection } from './services/geminiService';
import type { UploadedFile, Result } from './types';

// Định nghĩa các bước hướng dẫn
const TOUR_STEPS = [
  {
    targetId: 'tour-apikey',
    title: 'Bước 1: Lấy và nhập API Key',
    content: (
      <div className="flex flex-col space-y-3">
        <p>Để sử dụng ứng dụng, bạn cần có Gemini API Key miễn phí từ Google.</p>
        <p>1. Nhấn vào link <strong>Lấy API Key</strong> bên phải ô nhập để mở Google AI Studio.</p>
        <p>2. Chọn <strong>"Create API key"</strong>, copy mã và dán vào ô nhập.</p>
        <p>3. Chọn phiên bản API và nhấn <strong>Lưu cấu hình</strong>.</p>
        <img 
          src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" 
          alt="Hướng dẫn lấy API Key" 
          className="rounded-lg border border-gray-200 w-full h-24 object-contain bg-slate-100 p-2" 
        />
        <p>Hoặc xem video hướng dẫn chi tiết:</p>
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <iframe 
            className="absolute top-0 left-0 w-full h-full rounded-lg"
            src="https://www.youtube.com/embed/O_9EXZN28nE" 
            title="Hướng dẫn lấy Gemini API Key" 
            frameBorder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowFullScreen>
          </iframe>
        </div>
      </div>
    )
  },
  {
    targetId: 'tour-upload',
    title: 'Bước 2: Tải ảnh gốc',
    content: 'Hãy chọn một bức ảnh rõ mặt của bạn. Ảnh càng rõ nét, kết quả càng đẹp. Nhấn vào khung này để tải lên.'
  },
  {
    targetId: 'tour-templates',
    title: 'Bước 3: Chọn mẫu nhanh',
    content: 'Bạn bí ý tưởng? Hãy chọn ngay một phong cách mẫu ở đây (Doanh nhân, Cyberpunk, Áo dài...).'
  },
  {
    targetId: 'tour-prompt',
    title: 'Bước 4: Chỉnh sửa mô tả',
    content: 'Bạn có thể chỉnh sửa lại mô tả theo ý muốn để AI hiểu rõ hơn bạn muốn gì.'
  },
  {
    targetId: 'tour-settings',
    title: 'Bước 5: Cài đặt nâng cao',
    content: 'Chọn góc máy (toàn thân, chân dung...) và số lượng ảnh bạn muốn tạo.'
  },
  {
    targetId: 'tour-generate',
    title: 'Bước 6: Tạo tác phẩm',
    content: 'Cuối cùng, nhấn nút "Tạo Ngay" và chờ vài giây để xem phép màu!'
  }
];

const App: React.FC = () => {
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [numberOfImages, setNumberOfImages] = useState<number>(1);
  const [cameraAngle, setCameraAngle] = useState<string>('default');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultsHistory, setResultsHistory] = useState<Result[]>([]);
  const [activeResult, setActiveResult] = useState<Result | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') || '' : '');
  const [isApiKeySaved, setIsApiKeySaved] = useState<boolean>(false);
  
  // State cho Tour Guide
  const [isTourActive, setIsTourActive] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [highlightStyle, setHighlightStyle] = useState<React.CSSProperties>({});
  
  const resultCache = useRef(new Map<string, Result[]>());

  // Xử lý Tour: Tính toán vị trí highlight
  const updateHighlightPosition = useCallback(() => {
    if (!isTourActive) return;

    const step = TOUR_STEPS[currentStepIndex];
    const element = document.getElementById(step.targetId);

    if (element) {
      const rect = element.getBoundingClientRect();
      const padding = 8; // Padding xung quanh element
      
      // Cuộn tới element nếu nó bị khuất
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });

      setHighlightStyle({
        top: rect.top - padding + window.scrollY,
        left: rect.left - padding + window.scrollX,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
        position: 'absolute',
        zIndex: 60, // Cao hơn overlay
        borderRadius: '12px',
        // Box shadow "khổng lồ" để làm tối mọi thứ xung quanh box highlight
        boxShadow: '0 0 0 9999px rgba(0, 11, 30, 0.85)', 
        pointerEvents: 'none', // Để click xuyên qua được vào element bên dưới nếu cần (nhưng ở đây ta chặn bằng overlay ảo)
        transition: 'all 0.4s ease-out'
      });
    }
  }, [isTourActive, currentStepIndex]);

  useEffect(() => {
    updateHighlightPosition();
    window.addEventListener('resize', updateHighlightPosition);
    return () => window.removeEventListener('resize', updateHighlightPosition);
  }, [updateHighlightPosition]);

  const startTour = () => {
    setIsTourActive(true);
    setCurrentStepIndex(0);
  };

  const nextStep = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setIsTourActive(false); // Kết thúc tour
    }
  };

  const handleToastClose = () => {
    setError(null);
  };

  const getFileHash = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleGenerate = useCallback(async () => {
    if (!uploadedFile || !prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setActiveResult(null); 

    try {
      const imageHash = await getFileHash(uploadedFile.file);
      const cacheKey = `${imageHash}-${prompt.trim()}-${numberOfImages}-${cameraAngle}`;

      if (resultCache.current.has(cacheKey)) {
        const cachedResults = resultCache.current.get(cacheKey)!;
        setResultsHistory(prev => {
            const uniqueHistory = prev.filter(r => !cachedResults.some(cr => cr.id === r.id));
            return [...cachedResults, ...uniqueHistory].slice(0, 10);
        });
        setActiveResult(cachedResults[0]);
        setIsLoading(false);
        return;
      }
      
      // Auto-save the API Key so it won't complain if they forgot to click "Lưu"
      if (apiKeyInput.trim() && typeof window !== 'undefined') {
        localStorage.setItem('gemini_api_key', apiKeyInput.trim());
      }

      const { newImageBase64Array } = await generateEditedImage(
        uploadedFile.file, 
        prompt, 
        numberOfImages,
        cameraAngle,
        apiKeyInput.trim()
      );
      
      const newResults: Result[] = newImageBase64Array.map(base64 => ({
        id: Date.now() + Math.random(),
        imageDataUrl: `data:image/png;base64,${base64}`,
        prompt: prompt,
        originalFile: uploadedFile
      }));
      
      resultCache.current.set(cacheKey, newResults);
      setResultsHistory(prev => [...newResults, ...prev].slice(0, 10));
      setActiveResult(newResults[0]);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedFile, prompt, isLoading, numberOfImages, cameraAngle]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        if (uploadedFile && prompt.trim() && !isLoading) {
          handleGenerate();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleGenerate, uploadedFile, prompt, isLoading]);

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark text-slate-200 font-sans selection:bg-brand-yellow selection:text-brand-dark relative">
      <Header onStartTour={startTour} />
      
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-10 animate-fade-in-down">
          <h1 className="text-4xl sm:text-6xl font-serif font-medium tracking-tight text-white leading-tight drop-shadow-lg">
            TẠO ẢNH VÀ VIDEO NHƯ Ý
          </h1>
          <p className="mt-4 text-slate-400 text-lg max-w-2xl mx-auto font-light tracking-wide">
             AI Photo & Video Master
          </p>
          
          <div id="tour-apikey" className="mt-6 max-w-2xl mx-auto bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-start w-full relative">
            <label className="text-sm font-medium text-slate-700 mb-2 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-slate-400 transform -scale-x-100" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z" clipRule="evenodd" />
              </svg>
              Gemini API Key
            </label>
            <input 
              type="password" 
              className="w-full bg-white text-slate-900 border-2 border-blue-500/80 rounded-lg px-4 py-2 text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-600 transition-all shadow-inner"
              value={apiKeyInput}
              onChange={(e) => {
                const val = e.target.value;
                setApiKeyInput(val);
                setIsApiKeySaved(false);
                if (typeof window !== 'undefined') {
                  localStorage.setItem('gemini_api_key', val.trim());
                }
              }}
            />

            <div className="flex justify-between w-full mt-5 mb-2 items-end">
              <label className="text-sm font-medium text-slate-700">
                Phiên bản API
              </label>
              <button className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center font-medium transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
                Tải danh sách mới nhất
              </button>
            </div>
            
            <div className="w-full relative">
              <select 
                className="w-full appearance-none bg-white text-slate-700 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-sm"
                defaultValue={typeof window !== 'undefined' ? (localStorage.getItem('gemini_api_version') || 'gemini-3.1-flash-lite-preview') : 'gemini-3.1-flash-lite-preview'}
                onChange={(e) => localStorage.setItem('gemini_api_version', e.target.value)}
              >
                <option value="gemini-3.1-flash-lite-preview">Gemini 3.1 Flash Lite Preview</option>
                <option value="gemini-2.5-flash-image">Gemini 2.5 Flash Image / Core</option>
                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="flex justify-between items-center w-full mt-6">
              <button 
                onClick={async () => {
                   const btn = document.getElementById('btn-test-conn');
                   if (!apiKeyInput.trim()) {
                     alert("Vui lòng nhập API Key trước khi kiểm tra!");
                     return;
                   }
                   if(btn) { btn.innerHTML = "Đang kiểm tra..."; }
                   const isSuccess = await testConnection(apiKeyInput.trim());
                   if(btn) { 
                     if (isSuccess) {
                       btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg> Kết nối thành công!`; 
                       btn.classList.add('text-green-600', 'border-green-300', 'bg-green-50'); 
                     } else {
                       btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Kết nối thất bại`; 
                       btn.classList.add('text-red-600', 'border-red-300', 'bg-red-50'); 
                     }
                     setTimeout(() => {
                        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" /></svg> Kiểm tra kết nối`; 
                        btn.classList.remove('text-green-600', 'border-green-300', 'bg-green-50', 'text-red-600', 'border-red-300', 'bg-red-50'); 
                     }, 3000);
                   }
                }}
                id="btn-test-conn"
                className="flex items-center text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded-md text-sm font-medium transition-colors shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0" />
                </svg>
                Kiểm tra kết nối
              </button>
              
              <button
                onClick={() => {
                  const keyToSave = apiKeyInput.trim();
                  localStorage.setItem('gemini_api_key', keyToSave);
                  setApiKeyInput(keyToSave);
                  setIsApiKeySaved(true);
                  setTimeout(() => setIsApiKeySaved(false), 3000);
                }}
                className={`flex items-center px-6 py-2 rounded-md text-sm font-medium transition-colors shadow-sm ${
                  isApiKeySaved 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-[#6b21a8] hover:bg-purple-800 text-white'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                {isApiKeySaved ? 'Đã lưu' : 'Lưu cấu hình'}
              </button>
            </div>
            
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-indigo-500 hover:text-indigo-600 text-xs mt-4 flex items-center transition-colors absolute top-4 right-6 font-medium"
            >
              Lấy API Key
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col h-full">
            <InputPanel
              uploadedFile={uploadedFile}
              setUploadedFile={setUploadedFile}
              prompt={prompt}
              setPrompt={setPrompt}
              onGenerate={handleGenerate}
              isLoading={isLoading}
              setError={setError}
              numberOfImages={numberOfImages}
              setNumberOfImages={setNumberOfImages}
              cameraAngle={cameraAngle}
              setCameraAngle={setCameraAngle}
            />
          </div>
          
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-full">
            <ResultPanel
              isLoading={isLoading}
              activeResult={activeResult}
              history={resultsHistory}
              setActiveResult={setActiveResult}
              onRegenerate={handleGenerate}
            />
          </div>
        </div>
      </main>
      
      <Footer />
      {error && <Toast message={error} onClose={handleToastClose} />}
      
      {/* Customer Support Chatbot */}
      <ChatBot />

      {/* TOUR GUIDE OVERLAY */}
      {isTourActive && (
        <div className="absolute top-0 left-0 w-full h-full z-[100] overflow-hidden pointer-events-none">
          {/* Highlight Box (Uses box-shadow to dim surroundings) */}
          <div style={highlightStyle} className="border-2 border-brand-yellow animate-pulse">
             {/* Tooltip Card - Positioned relative to the highlight box */}
             <div 
                className="absolute left-1/2 -translate-x-1/2 mt-4 top-full w-72 sm:w-80 bg-white text-brand-dark p-4 rounded-xl shadow-2xl pointer-events-auto z-[70]"
             >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase text-brand-blue tracking-wider">
                    Hướng dẫn {currentStepIndex + 1}/{TOUR_STEPS.length}
                  </span>
                  <button onClick={() => setIsTourActive(false)} className="text-gray-400 hover:text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                <h3 className="font-bold text-lg mb-1">{TOUR_STEPS[currentStepIndex].title}</h3>
                <div className="text-sm text-gray-600 mb-4 leading-relaxed">
                  {TOUR_STEPS[currentStepIndex].content}
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={nextStep}
                    className="bg-brand-blue text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors shadow-md"
                  >
                    {currentStepIndex === TOUR_STEPS.length - 1 ? 'Hoàn tất' : 'Tiếp theo →'}
                  </button>
                </div>
                
                {/* Arrow pointing up */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white transform rotate-45"></div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;