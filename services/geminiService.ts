import { GoogleGenAI } from "@google/genai";
import { GenerationResponse } from "../types";

// Helper to convert File to Base64 string
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateEditedImage = async (
  file: File,
  prompt: string,
  numberOfImages: number = 1,
  cameraAngle: string = 'default',
  overrideApiKey?: string
): Promise<GenerationResponse> => {
  try {
    const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null;
    let apiKey = overrideApiKey || userApiKey;
    if (!apiKey && typeof process !== 'undefined' && process.env) {
      apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || null;
    }
    if (!apiKey && import.meta.env) {
      apiKey = import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY || null;
    }
    if (!apiKey) {
      throw new Error("Vui lòng nhập API Key của bạn vào ô 'Gemini API Key' để bắt đầu tạo ảnh.");
    }

    const ai = new GoogleGenAI({ apiKey });
    const userModelId = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_version') : null;
    const modelId = userModelId || "gemini-2.5-flash-image";

    const imagePart = await fileToGenerativePart(file);
    
    // Determine prompt suffix based on camera angle
    let anglePrompt = "";
    switch (cameraAngle) {
      case 'full-body':
        anglePrompt = "Toàn thân, chụp xa để lấy hết dáng người (Full body shot, wide angle).";
        break;
      case '45-degree':
        anglePrompt = "Góc nhìn nghiêng 45 độ (3/4 view, 45-degree angle).";
        break;
      case 'top-down':
        anglePrompt = "Góc chụp từ trên cao xuống (High angle shot, top-down view).";
        break;
      case 'front':
        anglePrompt = "Góc nhìn chính diện, nhìn thẳng vào camera (Front view, looking at camera).";
        break;
      default:
        anglePrompt = "";
    }

    // Construct the prompt. For editing/preserving face, we pass both the image and the text instruction.
    // We add a system-like hint to the prompt to encourage face preservation if not explicitly stated,
    // though the user prompt is primary.
    const fullPrompt = `${prompt}. ${anglePrompt} Giữ nguyên nét mặt và đặc điểm nhận dạng của người trong ảnh gốc.`;

    const generatedImages: string[] = [];

    // Lặp tuần tự để tránh lỗi 429 Too Many Requests do gửi quá nhiều request cùng lúc
    for (let i = 0; i < numberOfImages; i++) {
      let retries = 3;
      let success = false;
      
      while (retries > 0 && !success) {
        try {
          const response = await ai.models.generateContent({
            model: modelId,
            contents: {
              parts: [
                imagePart,
                { text: fullPrompt }
              ]
            }
          });

          const parts = response.candidates?.[0]?.content?.parts;
          if (parts) {
            for (const part of parts) {
              if (part.inlineData && part.inlineData.data) {
                generatedImages.push(part.inlineData.data);
                success = true;
                break;
              }
            }
          }
          
          if (!success) {
            // Nếu không có ảnh trong response, thử lại
            retries--;
            if (retries > 0) await new Promise(r => setTimeout(r, 1500));
          }
        } catch (err: any) {
          const errMsg = err?.message || String(err);
          // Nếu lỗi 429 (Rate limit)
          if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("quota")) {
             retries--;
             if (retries > 0) {
               await new Promise(r => setTimeout(r, 3000)); // Đợi 3s rồi retry do limit
             } else {
               throw err; // Hết số lần retry
             }
          } else {
            throw err; // Quăng lỗi khác lên ngay
          }
        }
      }
    }

    if (generatedImages.length === 0) {
        throw new Error("Không tạo được ảnh nào. Vui lòng thử lại với mô tả khác hoặc ảnh chụp rõ hơn.");
    }

    return { newImageBase64Array: generatedImages };

  } catch (error) {
    console.error("Gemini Service Error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED") || errorMessage.includes("quota")) {
      throw new Error("Lỗi hạn mức (Quota Exceeded): Tài khoản Google của bạn đã hết lượt dùng miễn phí hoặc gửi quá nhanh. Lưu ý: Tạo nhiều API Key trên cùng 1 tài khoản Gmail sẽ KHÔNG có tác dụng. Vui lòng thử dùng 1 tài khoản Gmail khác hoàn toàn để tạo API Key, hoặc đợi hệ thống reset hạn mức vào ngày mai!");
    }

    if (errorMessage.includes("400") || errorMessage.includes("API_KEY_INVALID") || errorMessage.includes("not valid") || errorMessage.includes("key")) {
      throw new Error("API Key bạn nhập không hợp lệ hoặc bị lỗi. Vui lòng kiểm tra và nhập lại API Key chính xác.");
    }
    
    throw new Error(errorMessage || "Đã xảy ra lỗi khi gọi Gemini API.");
  }
};

export const testConnection = async (apiKey: string): Promise<boolean> => {
  try {
    const ai = new GoogleGenAI({ apiKey });
    // Just try a simple fast prompt to test the key
    const chat = ai.chats.create({ model: 'gemini-2.5-flash' });
    await chat.sendMessage({ message: "Hello" });
    return true;
  } catch (error) {
    console.error("Test Connection Error:", error);
    return false;
  }
};

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export const getChatResponse = async (history: ChatMessage[], newMessage: string, overrideApiKey?: string): Promise<string> => {
  try {
    const userApiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null;
    let apiKey = overrideApiKey || userApiKey;
    if (!apiKey && typeof process !== 'undefined' && process.env) {
      apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || null;
    }
    if (!apiKey && import.meta.env) {
      apiKey = import.meta.env.VITE_API_KEY || import.meta.env.VITE_GEMINI_API_KEY || null;
    }
    if (!apiKey) throw new Error("Vui lòng nhập API Key của bạn vào ô 'Gemini API Key'.");

    const ai = new GoogleGenAI({ apiKey });
    const userModelId = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_version') : null;
    
    // Chuyển đổi lịch sử chat sang định dạng API
    // Lưu ý: Lịch sử nên được quản lý cẩn thận để không vượt quá giới hạn token, 
    // ở đây ta lấy tối đa 10 tin nhắn gần nhất.
    const contents = history.slice(-10).map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Tạo phiên chat
    const chat = ai.chats.create({
      model: userModelId || 'gemini-3-flash-preview',
      history: contents,
      config: {
        systemInstruction: `Bạn là nhân viên Chăm sóc Khách hàng (CSKH) tận tâm của ứng dụng "Tạo Ảnh PROFILE Sang Trọng" (App của Tien Khanh KOL AI Master).
        
        Nhiệm vụ của bạn:
        1. Hướng dẫn khách hàng sử dụng app: Tải ảnh -> Chọn mẫu -> Sửa prompt -> Tạo ảnh.
        2. Giải thích các tính năng: Các mẫu (Doanh nhân, Cyberpunk...), góc chụp, số lượng ảnh.
        3. Tư vấn prompt (câu lệnh): Nếu khách muốn ảnh đẹp hơn, hãy gợi ý họ mô tả chi tiết về ánh sáng, trang phục, bối cảnh.
        4. Xử lý lỗi: Nếu khách báo lỗi, hãy hỏi cụ thể (ví dụ: "Ảnh bị méo mặt hay lỗi tải lên?").
        5. Cung cấp thông tin liên hệ: Khi khách hàng hỏi về tác giả, muốn liên hệ hợp tác, hỗ trợ chuyên sâu hoặc donate/mời cà phê, hãy cung cấp đầy đủ thông tin sau:
           - Tên: Nguyễn Tiến Khanh
           - Danh hiệu: Chuyên Gia KOL AI GLOBAL
           - Zalo/ĐT: 0938519369
           - Facebook: https://www.facebook.com/khanh.tien.522
           - YouTube: https://www.youtube.com/@TienKhanhKOLAI
           - Tài Khoản Ngân Hàng (Donate): Sacombank - Số TK: 060246192041 - Chủ TK: NGUYEN TIEN KHANH
        
        Phong cách giao tiếp:
        - Thân thiện, chuyên nghiệp, kiên nhẫn.
        - Luôn trả lời bằng tiếng Việt.
        - Trả lời ngắn gọn, đi thẳng vào vấn đề (khách hàng không thích đọc dài).
        - CHỦ ĐỘNG HỎI LẠI khách hàng để làm rõ vấn đề. Ví dụ: "Bạn muốn ảnh phong cách nào ạ?", "Ảnh gốc của bạn có rõ mặt không?".
        
        Tuyệt đối không:
        - Không nói mình là AI vô tri, hãy xưng là "mình" hoặc "em" (nhân viên hỗ trợ).
        - Không đề cập đến các vấn đề chính trị, tôn giáo.
        `
      }
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text || "Xin lỗi, hiện tại hệ thống đang bận. Bạn vui lòng thử lại sau nhé!";

  } catch (error) {
    console.error("Chatbot Error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (errorMessage.includes("429") || errorMessage.includes("RESOURCE_EXHAUSTED") || errorMessage.includes("quota")) {
      return "Chào bạn, API Key của bạn bị lỗi giới hạn (Quota Exceeded) - do tài khoản Google đã hết lượt dùng miễn phí hoặc gửi quá nhanh. Tạo nhiều API Key trên cùng 1 tài khoản sẽ không thêm hạn mức. Bạn có thể dùng 1 tài khoản Google khác hoàn toàn tạo key nhé, hoặc chờ reset vào ngày mai!";
    }
    if (errorMessage.includes("400") || errorMessage.includes("API_KEY_INVALID") || errorMessage.includes("not valid") || errorMessage.includes("key")) {
      return "API Key bạn nhập không hợp lệ. Vui lòng kiểm tra và nhập lại API Key chính xác ở phía trên nhé!";
    }
    return "Xin lỗi, mình đang gặp chút trục trặc kết nối. Bạn kiểm tra lại mạng giúp mình nhé!";
  }
};