import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { ApiClientConfig, ApiResponse, RequestOptions } from './types';

/**
 * A reusable API client for making HTTP requests
 */
export class ApiClient {
  private axiosInstance: AxiosInstance;
  private config: ApiClientConfig;
  private token?: string;

  constructor(config: ApiClientConfig) {
    this.config = config;
    this.token = config.token;

    // Create axios instance with base configuration
    this.axiosInstance = axios.create({
      baseURL: config.baseUrl,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config.axiosConfig,
    });

    // Setup response interceptor for handling 401 errors
    this.setupInterceptors();
  }

  /**
   * Setup axios interceptors for error handling
   */
  private setupInterceptors(): void {
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Clear token on unauthorized response
          if (this.config.clearToken) {
            this.config.clearToken();
          }
          this.token = undefined;

          // Call the onUnauthorized callback if provided
          if (this.config.onUnauthorized) {
            this.config.onUnauthorized();
          }
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Get common headers including authorization
   */
  private getCommonHeaders(additionalHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      ...this.config.headers,
      ...additionalHeaders,
    };

    // Get token from callback if provided, otherwise use stored token
    const token = this.config.getToken ? this.config.getToken() : this.token;

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Get the full URL for a request path
   */
  private getFullUrl(requestPath: string): string {
    // If the path already includes the base URL, return as is
    if (requestPath.includes(this.config.baseUrl)) {
      return requestPath;
    }
    // Ensure there's no double slash
    const path = requestPath.startsWith('/') ? requestPath : `/${requestPath}`;
    return `${this.config.baseUrl}${path}`;
  }

  /**
   * GET request
   */
  async get<T = any>(requestPath: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.get<T>(requestPath, {
      headers: this.getCommonHeaders(options?.headers),
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * POST request
   */
  async post<T = any>(requestPath: string, data?: any, options?: RequestOptions): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.post<T>(requestPath, data, {
      headers: this.getCommonHeaders(options?.headers),
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T = any>(requestPath: string, data?: any, options?: RequestOptions): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.put<T>(requestPath, data, {
      headers: this.getCommonHeaders(options?.headers),
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * PATCH request
   */
  async patch<T = any>(requestPath: string, data?: any, options?: RequestOptions): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.patch<T>(requestPath, data, {
      headers: this.getCommonHeaders(options?.headers),
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T = any>(requestPath: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    const response = await this.axiosInstance.delete<T>(requestPath, {
      headers: this.getCommonHeaders(options?.headers),
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * Set the authentication token
   */
  setToken(token: string): void {
    this.token = token;
    if (this.config.saveToken) {
      this.config.saveToken(token);
    }
  }

  /**
   * Get the current authentication token
   */
  getToken(): string | undefined {
    return this.config.getToken ? this.config.getToken() ?? undefined : this.token;
  }

  /**
   * Clear the authentication token
   */
  clearToken(): void {
    this.token = undefined;
    if (this.config.clearToken) {
      this.config.clearToken();
    }
  }

  /**
   * Get the base URL
   */
  getBaseUrl(): string {
    return this.config.baseUrl;
  }

  /**
   * Get RESTful entity URL (e.g., /users/123)
   */
  getRestfulEntityUrl(url: string, data: { id: string | number }): string {
    return `${url}/${data.id}`;
  }

  /**
   * Update the base URL
   */
  setBaseUrl(baseUrl: string): void {
    this.config.baseUrl = baseUrl;
    this.axiosInstance.defaults.baseURL = baseUrl;
  }

  /**
   * Upload file with FormData
   */
  async upload<T = any>(requestPath: string, formData: FormData, options?: RequestOptions): Promise<ApiResponse<T>> {
    const headers = this.getCommonHeaders(options?.headers);
    
    // Remove Content-Type header for FormData (let browser/axios set it with boundary)
    delete headers['Content-Type'];

    const response = await this.axiosInstance.post<T>(requestPath, formData, {
      headers,
      params: options?.params,
      timeout: options?.timeout,
    });
    return response.data;
  }

  /**
   * Check if currently authenticated
   */
  isAuthenticated(): boolean {
    const token = this.config.getToken ? this.config.getToken() : this.token;
    return token !== null && token !== undefined && token !== '';
  }

  /**
   * Get current authentication info
   */
  getAuthInfo(): { token?: string; headers?: Record<string, string> } {
    const token = this.config.getToken ? this.config.getToken() : this.token;
    return {
      token: token ?? undefined,
      headers: this.config.headers,
    };
  }

  /**
   * Get the axios instance for advanced use cases
   */
  getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

