export interface UploadFileInput {
  buffer: Buffer;
  mimeType: string;
  folder: string;
  ownerId: string;
}

export interface UploadFileResult {
  key: string;
  url: string;
}

export interface IStorageService {
  uploadFile(input: UploadFileInput): Promise<UploadFileResult>;
  deleteFileByUrl(fileUrl: string): Promise<void>;
  getSignedReadUrl(fileUrl: string, expiresInSeconds?: number): Promise<string>;
}
