export interface UploadedFile {
  file: File;
  previewUrl: string;
}

export interface Result {
  id: number;
  imageDataUrl: string;
  prompt: string;
  originalFile: UploadedFile;
}

export interface GenerationResponse {
  newImageBase64Array: string[];
}
