import { STORAGE_KEYS } from "../constants/storage.constants"
import type { AuthUser } from "../types/user.types"

export const tokenUtil =  {
    getAccesstoken() : string | null {
      return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)
    },
    setAccessToken(token : string) : void{
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN , token)
    },
    getRefreshToken() : string | null {
        return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN)
    },
    setRefreshToken(token : string) : void {
       localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN , token)
    },
    getStoredUser() : AuthUser | null {
        const rawUser = localStorage.getItem(STORAGE_KEYS.USER)
        if(!rawUser) return null
        try {
            return JSON.parse(rawUser) as AuthUser

        } catch (error) {
            localStorage.removeItem(STORAGE_KEYS.USER)
            return null
        }
    },
    setStoredUser(user : AuthUser) : void {
      localStorage.setItem(STORAGE_KEYS.USER,JSON.stringify(user))
    },
    setAuthSession(data: {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
  }): void {
    this.setAccessToken(data.accessToken);
    this.setRefreshToken(data.refreshToken);
    this.setStoredUser(data.user);
  },
  clearAuthSession(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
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