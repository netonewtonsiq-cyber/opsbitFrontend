import { API } from '@/api/index';

interface APIError extends Error {
  status?: number;
  info?: Record<string, unknown>;
}

// Generic fetcher for SWR
export const fetcher = async (url: string) => {
  try {
    const response = await API.get(url);
    return response.data;
  } catch (error: unknown) {
    // Enhanced error handling
    const apiError = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
    const errorMessage = apiError?.response?.data?.message || apiError?.message || 'An error occurred';
    const status = apiError?.response?.status || 500;

    // Create a more detailed error object
    const enhancedError: APIError = new Error(errorMessage);
    enhancedError.status = status;
    enhancedError.info = apiError?.response?.data || {};

    throw enhancedError;
  }
};

// POST fetcher for mutations
export const postFetcher = async (url: string, data: Record<string, unknown>) => {
  try {
    const response = await API.post(url, data);
    return response.data;
  } catch (error: unknown) {
    const apiError = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
    const errorMessage = apiError?.response?.data?.message || apiError?.message || 'An error occurred';
    const status = apiError?.response?.status || 500;

    const enhancedError: APIError = new Error(errorMessage);
    enhancedError.status = status;
    enhancedError.info = apiError?.response?.data || {};

    throw enhancedError;
  }
};

// PUT fetcher for updates
export const putFetcher = async (url: string, data: Record<string, unknown>) => {
  try {
    const response = await API.put(url, data);
    return response.data;
  } catch (error: unknown) {
    const apiError = error as { response?: { data?: { message?: string }; status?: number }; message?: string };
    const errorMessage = apiError?.response?.data?.message || apiError?.message || 'An error occurred';
    const status = apiError?.response?.status || 500;

    const enhancedError: APIError = new Error(errorMessage);
    enhancedError.status = status;
    enhancedError.info = apiError?.response?.data || {};

    throw enhancedError;
  }
};

// SWR configuration options
export const swrConfig = {
  refreshInterval: 300000, // Refresh every 5 minutes
  revalidateOnFocus: false, // Don't revalidate on window focus
  revalidateOnReconnect: true, // Revalidate on network reconnect
  dedupingInterval: 10000, // Dedupe requests within 10 seconds
  errorRetryCount: 3, // Retry failed requests 3 times
  errorRetryInterval: 5000, // Wait 5 seconds between retries
  fetcher,
};
