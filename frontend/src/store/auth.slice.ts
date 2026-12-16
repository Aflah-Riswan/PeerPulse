import axios from "axios";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser } from "../types/user.types";
import { refreshSession } from "../services/axios.instance";
import { tokenUtil } from "../utils/token.util";
import { authService } from "../services/auth.service";

const FORCE_LOGOUT_CODES = new Set([
  "ACCOUNT_SUSPENDED",
  "ACCOUNT_BANNED",
  "ACCOUNT_DELETED",
]);

interface AuthSliceState {
    user : AuthUser | null
    isAuthenticated : boolean
    isInitialized : boolean
    logoutReason : string | null
}
const initialState : AuthSliceState = {
    user : null,
    isAuthenticated : false,
    isInitialized : false,
    logoutReason : null
}

export const initializeAuth = createAsyncThunk<AuthUser, void, { rejectValue: string | null }>(
    "auth/initialize",
    async(_,{rejectWithValue})=>{
      try {
        const session = await refreshSession()
        return session.user
      } catch (error) {
        tokenUtil.clearAuthSession()
        const reason =
          axios.isAxiosError<{ code?: string; message?: string }>(error) &&
          error.response?.data?.code &&
          FORCE_LOGOUT_CODES.has(error.response.data.code)
            ? error.response.data.message ?? "Your account is restricted."
            : null;
        return rejectWithValue(reason);
      }
    }
)
export const logoutUser = createAsyncThunk("auth/logout",async()=>{
    try {
        await authService.logout()
    } catch {
        // Clear local session even if backend logout fails
    } finally {
        tokenUtil.clearAuthSession()
    }
})
export const authSlice = createSlice({
    name : "auth",
    initialState,
    reducers : {
        setCredentials(state , action : PayloadAction<AuthUser>){
           state.user = action.payload
           state.isAuthenticated = true
           state.isInitialized = true
           state.logoutReason = null
        },
        clearCredentials(state, action: PayloadAction<string | undefined>) {
            state.user = null
            state.isAuthenticated = false
            state.isInitialized = true
            state.logoutReason = action.payload ?? null
        },
        clearLogoutReason(state) {
            state.logoutReason = null
        },
        updateAuthUser(
            state,
            action: PayloadAction<Partial<Pick<AuthUser, "fullName" | "avatarUrl">>>
        ) {
            if (!state.user) return;
            state.user = { ...state.user, ...action.payload };
        }
    },
    extraReducers : (builder) => {
    builder
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitialized = true;
        state.logoutReason = null;
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
        state.logoutReason = action.payload ?? null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.logoutReason = null;
      });
    }

})

export const { setCredentials, clearCredentials, clearLogoutReason, updateAuthUser } = authSlice.actions
export default authSlice.reducer