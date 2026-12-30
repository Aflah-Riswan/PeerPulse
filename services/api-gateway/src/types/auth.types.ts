export interface TokenPayload {
  userId: string;
  email: string;
  role?: string;
}

export interface StoredRevocation {
  status: string;
  code: string;
  message: string;
}
