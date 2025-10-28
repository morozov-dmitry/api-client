# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-10-28

### Added
- Initial release of @uecsio/api-client
- TypeScript-first API client built on Axios
- Support for all HTTP methods (GET, POST, PUT, PATCH, DELETE)
- File upload support with FormData
- Flexible authentication with callback functions
- Configurable base URL as constructor parameter
- Custom `onUnauthorized` callback for 401 handling
- Token management with `getToken`, `saveToken`, `clearToken` callbacks
- Request options with params, headers, and timeout support
- `getRestfulEntityUrl()` utility method
- `isAuthenticated()` helper method
- `getAuthInfo()` helper method
- Comprehensive TypeScript type definitions
- Full documentation with framework examples (React, Vue, Node.js)

### Features
- **TypeScript Support**: Full type safety and IntelliSense
- **Flexible Configuration**: Configurable base URL and auth callbacks
- **Framework Agnostic**: Works with any JavaScript framework or vanilla JS
- **Axios-based**: Leverages Axios interceptors and features
- **Error Handling**: Automatic 401 handling with custom callbacks
- **Token Management**: Flexible token storage (localStorage, memory, custom)

### API Methods
- `get<T>(path, options?)` - GET requests with generic types
- `post<T>(path, data?, options?)` - POST requests
- `put<T>(path, data?, options?)` - PUT requests
- `patch<T>(path, data?, options?)` - PATCH requests
- `delete<T>(path, options?)` - DELETE requests
- `upload<T>(path, formData, options?)` - File upload with FormData
- `setToken(token)` - Set authentication token
- `getToken()` - Get current token
- `clearToken()` - Clear authentication token
- `isAuthenticated()` - Check if authenticated
- `getAuthInfo()` - Get current auth info
- `getBaseUrl()` - Get current base URL
- `setBaseUrl(url)` - Update base URL
- `getRestfulEntityUrl(url, data)` - Build RESTful entity URLs
- `getAxiosInstance()` - Access underlying Axios instance

