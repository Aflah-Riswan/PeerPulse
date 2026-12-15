import crypto from "crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  IStorageService,
  UploadFileInput,
  UploadFileResult
} from "../interfaces/storage.service.interface.js";
import { env } from "../../../config/env.js";
import { AppError } from "../../../errors/app-errors.js";
import { MIME_TO_EXTENSION } from "../../../constants/upload.constants.js";

export class S3StorageService implements IStorageService {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly region: string;
  private readonly publicBaseUrl: string;

  constructor() {
    this.bucket = env.AWS_S3_BUCKET_NAME;
    this.region = env.AWS_REGION;
    this.publicBaseUrl = env.AWS_S3_PUBLIC_BASE_URL.replace(/\/+$/, "");
    this.client = new S3Client({
      region: this.region,
      credentials:
        env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
          ? {
              accessKeyId: env.AWS_ACCESS_KEY_ID,
              secretAccessKey: env.AWS_SECRET_ACCESS_KEY
            }
          : undefined
    });
  }
  private assertConfigured(): void {
    if (!this.bucket || !this.region) {
      throw new AppError("S3 storage is not configured on the server", 500);
    }
  }
  private buildPublicUrl(key: string): string {
    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl}/${key}`;
    }
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }
  private extractKeyFromUrl(fileUrl: string): string | null {
    if (!fileUrl) return null;
    try {
      const parsed = new URL(fileUrl);
      const expectedS3Host = `${this.bucket}.s3.${this.region}.amazonaws.com`;

      if (this.publicBaseUrl) {
        const base = new URL(this.publicBaseUrl);
        if (parsed.hostname === base.hostname) {
          const basePath = base.pathname.replace(/\/+$/, "");
          const key = parsed.pathname.startsWith(`${basePath}/`)
            ? parsed.pathname.slice(basePath.length + 1)
            : parsed.pathname.replace(/^\/+/, "");
          return key || null;
        }
      }

      if (parsed.hostname === expectedS3Host) {
        const key = decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
        return key || null;
      }

      return null;
    } catch {
      return null;
    }
  }
  async uploadFile(input: UploadFileInput): Promise<UploadFileResult> {
    this.assertConfigured();

    const ext = MIME_TO_EXTENSION[input.mimeType];
    if (!ext) {
      throw new AppError("Unsupported file type", 400);
    }

    const key = `${input.folder}/${input.ownerId}/${crypto.randomUUID()}.${ext}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: input.buffer,
        ContentType: input.mimeType
      })
    );

    return {
      key,
      url: this.buildPublicUrl(key)
    };
  }

  async deleteFileByUrl(fileUrl: string): Promise<void> {
    if (!this.bucket || !this.region) return;
    const key = this.extractKeyFromUrl(fileUrl);
    if (!key) return;

    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key
      })
    );
  }

  async getSignedReadUrl(fileUrl: string, expiresInSeconds = 900): Promise<string> {
    if (!fileUrl || !this.bucket || !this.region) return fileUrl;
    const key = this.extractKeyFromUrl(fileUrl);
    if (!key) return fileUrl;

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ResponseContentDisposition: "inline"
    });

    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }
}
