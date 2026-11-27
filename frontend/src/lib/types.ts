export type SelectedImage = {
  id: string;
  key: string;
  file: File;
  previewUrl: string;
};

export type ProcessedImage = {
  id: string;
  originalName: string;
  originalUrl: string;
  outputName: string;
  resultUrl: string;
  blob: Blob;
};

export type StatusTone = "success" | "error" | "info";

export type StatusMessage = {
  tone: StatusTone;
  title: string;
  message: string;
};
