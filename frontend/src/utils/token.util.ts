import { STORAGE_KEYS } from "../constants/storage.constants"

let inMemoryAccessToken : string | null = null
export const tokenUtil =  {
    getAccesstoken() : string | null {
      return inMemoryAccessToken
    },
    setAccessToken(token : string) : void{
        inMemoryAccessToken = token
    },
  clearAuthSession(): void {
   inMemoryAccessToken = null
  },
  getPendingEmail(): string | null {
    return localStorage.getItem(STORAGE_KEYS.PENDING_EMAIL);
  },
  setPendingEmail(email: string): void {
    localStorage.setItem(STORAGE_KEYS.PENDING_EMAIL, email);
  },
  clearPendingEmail(): void {
    localStorage.removeItem(STORAGE_KEYS.PENDING_EMAIL);
  }
        
}