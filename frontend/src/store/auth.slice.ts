import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser } from "../types/user.types";
import { refreshSession } from "../services/axios.instance";
import { tokenUtil } from "../utils/token.util";
import { authService } from "../services/auth.service";

interface AuthSliceState {
    user : AuthUser | null
    isAuthenticated : boolean
    isInitialized : boolean
}
const initialState : AuthSliceState = {
    user : null,
    isAuthenticated : false,
    isInitialized : false
}

export const initializeAuth = createAsyncThunk<AuthUser>(
    "auth/initialize",
    async(_,{rejectWithValue})=>{
      try {
        const session = await refreshSession()
        return session.user
      } catch {
        tokenUtil.clearAuthSession()
        return rejectWithValue("Session expired");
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
        },
        clearCredentials(state) {
            state.user = null
            state.isAuthenticated = false
            state.isInitialized = true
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
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
      });
    }

})

export const { setCredentials, clearCredentials, updateAuthUser } = authSlice.actions
export default authSlice.reducer