import { apiClient } from './client';

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export const authApi = {
  login: async (email: string, password: string): Promise<TokenResponse> => {
    // Note: The backend explicitly takes email and password as query params or json body?
    // In auth.py it's defined as async def login(request, email: str, password: str) 
    // without a Pydantic model. Usually in FastAPI this expects Query parameters.
    const { data } = await apiClient.post<TokenResponse>(`/auth/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
    return data;
  },

  signup: async (userData: any): Promise<UserResponse> => {
    const { data } = await apiClient.post<UserResponse>('/auth/signup', userData);
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post('/auth/logout');
    return data;
  },

  getMe: async (): Promise<UserResponse> => {
    const { data } = await apiClient.get<UserResponse>('/auth/me');
    return data;
  }
};
