import { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

/**
 * Configuration options for the API client
 */
export interface ApiClientConfig {
  /**
   * Base URL for all API requests
   */
  baseUrl: string;

  /**
   * Initial authentication token (optional)
   */
  token?: string;

  /**
   * Custom headers to include in every request (optional)
   */
  headers?: Record<string, string>;

  /**
   * Callback function triggered on 401 Unauthorized responses
   * Use this to handle token expiration, redirect to login, etc.
   */
  onUnauthorized?: () => void;

  /**
   * Callback function to retrieve the current token
   * This is called before each request if provided
   */
  getToken?: () => string | null | undefined;

  /**
   * Callback function to save/update the token
   * Called when setToken is used
   */
  saveToken?: (token: string) => void;

  /**
   * Callback function to remove the token
   * Called on 401 responses or when clearToken is used
   */
  clearToken?: () => void;

  /**
   * Additional axios configuration
   */
  axiosConfig?: AxiosRequestConfig;
}

/**
 * Generic API response type
 */
export type ApiResponse<T = any> = T;

/**
 * HTTP method types
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Request options for API calls
 */
export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

