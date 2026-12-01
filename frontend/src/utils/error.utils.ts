import axios from "axios";

interface BackendErrorResponse {
  message?: string;
  errors?: Array<{ message?: string } | Record<string, string[]>>;
}
export const getErrorMessage = (error: unknown, fallbackMessage = "something went wrong plase try again later"): string => {
  if (axios.isAxiosError<BackendErrorResponse>(error)) {
    const responseData = error.response?.data;
    if (responseData?.message) {
      return responseData.message;
    }
    if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
      const firstError = responseData.errors[0]?.message;
      if (firstError) return firstError as string;
    }
    if (!error.response) {
      return "Unable to connect to the server. Please check your connection.";
    }

    return error.message || fallbackMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
};
