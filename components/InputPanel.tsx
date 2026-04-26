import React, { ChangeEvent, useRef } from 'react';
import type { UploadedFile } from '../types';

interface InputPanelProps {
  uploadedFile: UploadedFile | null;
  setUploadedFile: (file: UploadedFile | null) => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  setError: (msg: string | null) => void;
  numberOfImages: number;
  setNumberOfImages: (num: number) => void;
  cameraAngle: string;
  setCameraAngle: (angle: string) => void;
}

const CONCEPT_TEMPLATES = [
  {
    id: 'business',
    label: 'Lãnh Đạo',
    icon: '👔',
    prompt: 'Mặc vest doanh nhân cao cấp màu xanh navy hoặc đen, áo sơ mi trắng, phong thái lãnh đạo tự tin, bối cảnh văn phòng hiện đại sang trọng, ánh sáng studio chuyên nghiệp.'
  },
  {
    id: 'startup',
    label: 'Năng Động',
    icon: '⚡',
    prompt: 'Mặc áo khoác blazer kết hợp áo thun trơn, phong cách Smart Casual năng động và hiện đại, bối cảnh không gian làm việc sáng tạo (co-working space), ánh sáng tự nhiên.'
  },
  {
    id: 'studio',
    label: 'Nghệ Thuật',
    icon: '🎨',
    prompt: 'Trang phục đơn sắc tinh tế (áo cổ lọ hoặc sơ mi trơn), phông nền studio màu xám hoặc đen tối giản, ánh sáng tương phản nghệ thuật (Rembrandt lighting) làm nổi bật chân dung.'
  },
  {
    id: 'gala',
    label: 'Quý Phái',
    icon: '💎',
    prompt: 'Trang phục dự tiệc lộng lẫy (vest tuxedo hoặc váy dạ hội), bối cảnh sự kiện buổi tối với ánh đèn vàng ấm áp mờ ảo phía sau (bokeh), phong cách quý phái.'
  },
  {
    id: 'traditional',
    label: 'Cổ Phục',
    icon: '🏮',
    prompt: 'Mặc trang phục Áo Dài truyền thống Việt Nam (hoặc Cổ Phục), chất liệu lụa hoặc gấm sang trọng, bối cảnh kiến trúc cổ kính hoặc hoa sen, mang đậm bản sắc văn hóa Á Đông.'
  },
  {
    id: 'vintage',
    label: 'Hoài Niệm',
    icon: '🎞️',
    prompt: 'Phong cách thời trang cổ điển thập niên 90, màu ảnh film hạt nhẹ (film grain), trang phục vải linen hoặc tweed, bối cảnh quán cà phê cổ hoặc đường phố hoài niệm.'
  },
  {
    id: 'cyberpunk',
    label: 'Tương Lai',
    icon: '🌌',
    prompt: 'Phong cách tương lai (Futuristic), trang phục hiện đại sắc nét, bối cảnh thành phố về đêm với ánh đèn neon xanh tím (cyberpunk style), thần thái sắc sảo.'
  },
  {
    id: 'korean',
    label: 'Thanh Lịch',
    icon: '✨',
    prompt: 'Phong cách thời trang Hàn Quốc (Korean Style), trang phục pastel nhẹ nhàng, áo len hoặc sơ mi form rộng, bối cảnh quán cafe sáng sủa, màu ảnh trong trẻo, tươi sáng.'
  },
  {
    id: 'travel',
    label: 'Du Lịch',
    icon: '✈️',
    prompt: 'Trang phục du lịch thoải mái nhưng thời thượng, bối cảnh tại một địa danh nổi tiếng (Paris, Tokyo, hoặc bãi biển nhiệt đới), ánh sáng hoàng hôn rực rỡ.'
  },
  {
    id: 'sporty',
    label: 'Thể Thao',
    icon: '💪',
    prompt: 'Trang phục thể thao cao cấp, bối cảnh phòng tập gym hiện đại hoặc sân tennis, phong cách khỏe khoắn và tràn đầy năng lượng.'
  },
  {
    id: 'restore',
    label: 'Phục Chế',
    icon: '✨',
    prompt: 'Phục chế ảnh cũ, làm nét khuôn mặt, khử nhiễu, tăng độ phân giải, giữ nguyên các chi tiết gốc nhưng làm cho chúng trở nên sống động và rõ nét như mới chụp.'
  },
  {
    id: 'pickleball',
    label: 'Đánh Pickball',
    icon: '🎾',
    prompt: 'Mặc trang phục thể thao năng động chuyên dụng cho môn Pickleball, tay cầm vợt Pickleball, bối cảnh sân Pickleball hiện đại ngoài trời hoặc trong nhà, phong thái khỏe khoắn, tràn đầy năng lượng, ánh sáng tự nhiên rực rỡ.'
  }
];

export const InputPanel: React.FC<InputPanelProps> = ({
  uploadedFile,
  setUploadedFile,
  prompt,
  setPrompt,
  onGenerate,
  isLoading,
  setError,
  numberOfImages,
  setNumberOfImages,
  cameraAngle,
  setCameraAngle
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError("File ảnh quá lớn. Vui lòng chọn ảnh dưới 5MB.");
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setUploadedFile({ file, previewUrl });
      setError(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
       const file = e.dataTransfer.files[0];
       if (!file.type.startsWith('image/')) {
         setError("Vui lòng chỉ tải lên file ảnh.");
         return;
       }
       if (file.size > 5 * 1024 * 1024) {
        setError("File ảnh quá lớn. Vui lòng chọn ảnh dưới 5MB.");
        return;
      }
       const previewUrl = URL.createObjectURL(file);
       setUploadedFile({ file, previewUrl });
       setError(null);
    }
  };

  const clearFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectTemplate = (templatePrompt: string) => {
    setPrompt(templatePrompt);
  };

  return (
    <div className="bg-brand-panel rounded-2xl p-6 border border-brand-blue shadow-xl h-full flex flex-col">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-brand-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        1. TẢI ẢNH GỐC
      </h2>
      
      <div 
        id="tour-upload"
        className={`flex-grow relative border-2 border-dashed rounded-xl transition-all duration-300 flex flex-col items-center justify-center p-4 group
          ${uploadedFile ? 'border-brand-yellow bg-brand-dark/50' : 'border-brand-blue hover:border-brand-yellow hover:bg-brand-blue/10 cursor-pointer'}
        `}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => !uploadedFile && fileInputRef.current?.click()}
        style={{ minHeight: '200px' }}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
        
        {uploadedFile ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <img 
              src={uploadedFile.previewUrl} 
              alt="Preview" 
              className="max-h-56 object-contain rounded-lg shadow-md" 
            />
            <button 
              onClick={(e) => { e.stopPropagation(); clearFile(); }}
              className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow-lg transition-transform hover:scale-110"
              title="Xóa ảnh"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="text-center p-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-brand-blue/20 flex items-center justify-center text-brand-blue group-hover:text-brand-yellow group-hover:bg-brand-yellow/10 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-slate-300 font-medium">Nhấn để tải ảnh hoặc kéo thả</p>
            <p className="text-slate-500 text-sm mt-1">Hỗ trợ JPG, PNG (Max 5MB)</p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-brand-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          2. CHỌN/MÔ TẢ Ý TƯỞNG (Prompt)
        </h2>
        
        {/* Concept Templates Grid */}
        <div id="tour-templates" className="mb-4">
           <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wide">Chọn phong cách mẫu (Gợi ý)</label>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
             {CONCEPT_TEMPLATES.map((tpl) => (
               <button
                 key={tpl.id}
                 onClick={() => handleSelectTemplate(tpl.prompt)}
                 className="flex flex-col items-center justify-center p-2 rounded-lg bg-brand-dark border border-brand-blue/50 hover:border-brand-yellow hover:bg-brand-blue/20 transition-all group h-full"
                 title={tpl.prompt}
               >
                 <span className="text-xl mb-1 group-hover:scale-110 transition-transform">
                    {tpl.icon}
                 </span>
                 <span className="text-[10px] sm:text-xs font-medium text-slate-300 text-center leading-tight group-hover:text-brand-yellow">
                   {tpl.label}
                 </span>
               </button>
             ))}
           </div>
        </div>

        <div id="tour-prompt">
            <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Mô tả ý tưởng của bạn hoặc chọn mẫu ở trên..."
            className="w-full bg-brand-dark border border-brand-blue rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-yellow focus:border-brand-yellow transition-all resize-none h-24 text-sm"
            />
        </div>
        
      <div id="tour-settings" className="grid grid-cols-2 gap-4 mt-4">
           {/* Chọn góc máy */}
           <div className="flex flex-col">
             <label className="text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-widest">chọn góc máy</label>
             <select 
                value={cameraAngle}
                onChange={(e) => setCameraAngle(e.target.value)}
                className="w-full bg-brand-dark text-white text-sm border border-brand-blue/50 rounded-lg px-3 py-2.5 focus:outline-none focus:border-brand-yellow transition-colors appearance-none cursor-pointer"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23FFEA00\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
             >
               <option value="default">Mặc định (Tự nhiên)</option>
               <option value="portrait">Chân dung (Portrait)</option>
               <option value="close-up">Cận cảnh (Close-up)</option>
               <option value="full-body">Toàn thân (Full body)</option>
               <option value="low-angle">Từ dưới lên (Low angle)</option>
               <option value="high-angle">Từ trên xuống (High angle)</option>
               <option value="wide-shot">Góc rộng (Wide shot)</option>
               <option value="cinematic">Điện ảnh (Cinematic)</option>
               <option value="45-degree">Góc 45 độ (Side profile)</option>
             </select>
           </div>

           {/* Chọn số lượng */}
           <div className="flex flex-col">
             <label className="text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-widest">Số lượng ảnh</label>
             <select 
                value={numberOfImages}
                onChange={(e) => setNumberOfImages(Number(e.target.value))}
                className="w-full bg-brand-dark text-white text-sm border border-brand-blue/50 rounded-lg px-3 py-2.5 focus:outline-none focus:border-brand-yellow transition-colors appearance-none cursor-pointer"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23FFEA00\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '1rem' }}
             >
               <option value={1}>01 Ảnh</option>
               <option value={2}>02 Ảnh</option>
               <option value={3}>03 Ảnh</option>
               <option value={4}>04 Ảnh</option>
             </select>
           </div>
        </div>
        
        <div id="tour-generate">   
            <button
            onClick={onGenerate}
            disabled={!uploadedFile || !prompt.trim() || isLoading}
            className={`
                w-full mt-6 flex items-center justify-center px-8 py-3 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:-translate-y-1
                ${!uploadedFile || !prompt.trim() || isLoading 
                ? 'bg-brand-blue/50 text-slate-400 cursor-not-allowed border border-brand-blue' 
                : 'bg-brand-yellow text-brand-dark hover:bg-yellow-300 shadow-brand-yellow/20'
                }
            `}
            >
            {isLoading ? (
                <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-dark" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang tạo...
                </>
            ) : (
                <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Tạo Ngay
                </>
            )}
            </button>
        </div>
      </div>
    </div>
  );
};