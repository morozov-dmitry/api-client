# Usage Examples

## Migration from Old Code

Your old Vue.js code:

```javascript
import { APIService } from './index.js';

// Using the service
const users = await APIService.get('/users');
APIService.setToken(token);
```

New TypeScript code:

```typescript
import { ApiClient } from '@uecsio/api-client';

const apiClient = new ApiClient({
  baseUrl: process.env.VUE_APP_BASE_API_HOST,
  getToken: () => localStorage.getItem('token'),
  saveToken: (token) => localStorage.setItem('token', token),
  clearToken: () => localStorage.removeItem('token'),
  onUnauthorized: () => {
    router.push({ name: 'Login' });
  },
});

// Using the client
const users = await apiClient.get('/users');
apiClient.setToken(token);
```

## Real-World Examples

### 1. User Authentication

```typescript
import { ApiClient } from '@uecsio/api-client';

const apiClient = new ApiClient({
  baseUrl: 'https://api.example.com',
  getToken: () => localStorage.getItem('token'),
  saveToken: (token) => localStorage.setItem('token', token),
  clearToken: () => localStorage.removeItem('token'),
  onUnauthorized: () => {
    window.location.href = '/login';
  },
});

// Login
async function login(email: string, password: string) {
  try {
    const response = await apiClient.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    
    // Token is automatically saved via saveToken callback
    apiClient.setToken(response.token);
    
    return response.user;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

// Logout
function logout() {
  apiClient.clearToken();
  window.location.href = '/login';
}
```

### 2. CRUD Operations

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

// List users
async function getUsers(page: number = 1) {
  return await apiClient.get<User[]>('/users', {
    params: { page, limit: 10 },
  });
}

// Get single user
async function getUser(id: number) {
  return await apiClient.get<User>(`/users/${id}`);
}

// Or using the helper method
async function getUserAlt(id: number) {
  const url = apiClient.getRestfulEntityUrl('/users', { id });
  return await apiClient.get<User>(url);
}

// Create user
async function createUser(data: Omit<User, 'id'>) {
  return await apiClient.post<User>('/users', data);
}

// Update user
async function updateUser(id: number, data: Partial<User>) {
  return await apiClient.patch<User>(`/users/${id}`, data);
}

// Delete user
async function deleteUser(id: number) {
  return await apiClient.delete(`/users/${id}`);
}
```

### 3. File Upload

```typescript
async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  // For file uploads, you might want to use the axios instance directly
  const axios = apiClient.getAxiosInstance();
  
  const response = await axios.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${apiClient.getToken()}`,
    },
  });
  
  return response.data;
}
```

### 4. React Hook

```typescript
// useApi.ts
import { useState, useEffect } from 'react';
import { apiClient } from './api';

export function useApi<T>(endpoint: string, params?: any) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        setLoading(true);
        const result = await apiClient.get<T>(endpoint, { params });
        if (mounted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      mounted = false;
    };
  }, [endpoint, JSON.stringify(params)]);

  return { data, loading, error };
}

// Usage in component
function UsersList() {
  const { data: users, loading, error } = useApi<User[]>('/users');

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <ul>
      {users?.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### 5. Vue Composable

```typescript
// useApi.ts
import { ref, Ref } from 'vue';
import { apiClient } from './api';

export function useApi<T>(endpoint: string) {
  const data: Ref<T | null> = ref(null);
  const loading = ref(true);
  const error: Ref<Error | null> = ref(null);

  async function fetchData(params?: any) {
    try {
      loading.value = true;
      data.value = await apiClient.get<T>(endpoint, { params });
      error.value = null;
    } catch (err) {
      error.value = err as Error;
    } finally {
      loading.value = false;
    }
  }

  return {
    data,
    loading,
    error,
    fetchData,
  };
}

// Usage in component
export default {
  setup() {
    const { data: users, loading, error, fetchData } = useApi<User[]>('/users');

    onMounted(() => {
      fetchData();
    });

    return { users, loading, error };
  },
};
```

### 6. Multiple Environments

```typescript
// api.ts
import { ApiClient } from '@uecsio/api-client';

const getBaseUrl = () => {
  if (process.env.NODE_ENV === 'production') {
    return 'https://api.example.com';
  } else if (process.env.NODE_ENV === 'staging') {
    return 'https://api-staging.example.com';
  } else {
    return 'http://localhost:3000';
  }
};

export const apiClient = new ApiClient({
  baseUrl: getBaseUrl(),
  getToken: () => localStorage.getItem('token'),
  saveToken: (token) => localStorage.setItem('token', token),
  clearToken: () => localStorage.removeItem('token'),
  onUnauthorized: () => {
    window.location.href = '/login';
  },
});
```

### 7. With Request/Response Interceptors

```typescript
import { ApiClient } from '@uecsio/api-client';

const apiClient = new ApiClient({
  baseUrl: 'https://api.example.com',
});

// Add request interceptor
const axios = apiClient.getAxiosInstance();

axios.interceptors.request.use(
  (config) => {
    // Add timestamp to all requests
    config.params = {
      ...config.params,
      _t: Date.now(),
    };
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
axios.interceptors.response.use(
  (response) => {
    console.log('Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('Error:', error.config?.url, error.response?.status);
    return Promise.reject(error);
  }
);
```

### 8. With Retry Logic

```typescript
import { ApiClient } from '@uecsio/api-client';
import axiosRetry from 'axios-retry';

const apiClient = new ApiClient({
  baseUrl: 'https://api.example.com',
});

// Add retry logic
const axios = apiClient.getAxiosInstance();
axiosRetry(axios, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || 
           error.response?.status === 429;
  },
});
```

