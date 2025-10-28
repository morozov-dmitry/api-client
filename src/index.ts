import { ApiClient } from './ApiClient';
import type { ApiClientConfig } from './types';

export { ApiClient } from './ApiClient';
export type {
  ApiClientConfig,
  ApiResponse,
  HttpMethod,
  RequestOptions,
} from './types';

/**
 * Create a new ApiClient instance
 * Convenience function for creating API client instances
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  return new ApiClient(config);
}

