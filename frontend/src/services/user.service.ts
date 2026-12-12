import {API_ENDPOINTS } from "../constants/api.constants"
import type { UserHomeResponseData } from "../types/user-profile.types"
import type { ApiResponse } from "../types/user.types"

import { apiClient } from "./axios.instance"

export const userService =  {
    async getHomeData(signal?:AbortSignal) : Promise<UserHomeResponseData> {
        const  { data } = await apiClient.get<ApiResponse<UserHomeResponseData>>(API_ENDPOINTS.USERS.HOME,{signal})
        if(!data.data?.user){
            throw new Error(data.message || "Missing home data in server response")
        }
        return data.data
    }
}