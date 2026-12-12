import { useCallback, useEffect, useRef, useState } from "react"
import type { UserHomeDto } from "../types/user-profile.types"
import { userService } from "../services/user.service"
import axios from "axios"
import { getErrorMessage } from "../utils/error.utils"

export const useHomeData = () => {
  const [data , setData] = useState<UserHomeDto | null>(null)
  const [isLoading , setIsLoading] = useState<boolean>(true)
  const [error ,setError] = useState <string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const fetchHomeData = useCallback(async () => {
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    setIsLoading(true)
    setError(null)

    try {
      const response = await userService.getHomeData(controller.signal)
      setData(response.user)
    } catch (error) {
      if(axios.isCancel(error) || controller.signal.aborted){
        return
      }
      setError(getErrorMessage(error , 'Failed to fetch home data '))
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  },[])

  useEffect(()=>{
    void fetchHomeData()
    return () => {
      abortControllerRef.current?.abort()
    }
  },[fetchHomeData])
  
    return { data, isLoading, error, refetch: fetchHomeData };
}