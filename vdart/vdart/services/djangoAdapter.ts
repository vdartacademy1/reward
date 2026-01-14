/**
 * Django Backend API Adapter
 * Provides functions to call Django REST API endpoints.
 * Configure DJANGO_BACKEND_URL to enable.
 */

const DJANGO_BACKEND_URL = process.env.VITE_DJANGO_BACKEND_URL || 'http://localhost:8000';
const ENABLE_DJANGO = process.env.VITE_USE_DJANGO_BACKEND === 'true';

// Storage key for auth token
const STORAGE_KEY_AUTH_TOKEN = 'django_auth_token';

interface DjangoAuthResponse {
  token: string;
}

interface DjangoUserProfile {
  user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  role: string;
  team: string | null;
  avatar: string;
  join_date: string | null;
  months_of_service: number | null;
}

class DjangoBackendAdapter {
  private baseURL = DJANGO_BACKEND_URL;
  private enabled = ENABLE_DJANGO;

  /**
   * Get the auth token from storage
   */
  private getAuthToken(): string | null {
    return localStorage.getItem(STORAGE_KEY_AUTH_TOKEN);
  }

  /**
   * Set auth token
   */
  private setAuthToken(token: string) {
    localStorage.setItem(STORAGE_KEY_AUTH_TOKEN, token);
  }

  /**
   * Make a request to the Django API
   */
  private async request<T>(
    method: string,
    endpoint: string,
    body?: any,
    requireAuth = true
  ): Promise<T> {
    if (!this.enabled) {
      throw new Error('Django backend is not enabled');
    }

    const url = `${this.baseURL}/api${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (requireAuth) {
      const token = this.getAuthToken();
      if (!token) {
        throw new Error('Not authenticated with Django backend');
      }
      headers['Authorization'] = `Token ${token}`;
    }

    const options: RequestInit = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return null as T;
    }

    return response.json();
  }

  /**
   * Login with Django backend (token auth)
   */
  async login(username: string, password: string): Promise<{ token: string }> {
    // Django token auth typically uses /api-token-auth/ or similar
    // For now, we'll use a custom login endpoint
    const response = await this.request<DjangoAuthResponse>(
      'POST',
      '/login/',
      { username, password },
      false
    );
    this.setAuthToken(response.token);
    return { token: response.token };
  }

  /**
   * Get working experience data from Django
   */
  async getWorkingExperience(): Promise<DjangoUserProfile[]> {
    return this.request<DjangoUserProfile[]>(
      'GET',
      '/working-experience/'
    );
  }

  /**
   * Get all user profiles from Django
   */
  async getUserProfiles(): Promise<DjangoUserProfile[]> {
    return this.request<DjangoUserProfile[]>(
      'GET',
      '/profiles/'
    );
  }

  /**
   * Update a user's profile (e.g., join_date)
   */
  async updateUserProfile(
    userId: number,
    data: Partial<DjangoUserProfile>
  ): Promise<DjangoUserProfile> {
    return this.request<DjangoUserProfile>(
      'PATCH',
      `/profiles/${userId}/`,
      data
    );
  }

  /**
   * Get all teams
   */
  async getTeams(): Promise<any[]> {
    return this.request<any[]>('GET', '/teams/');
  }

  /**
   * Get all users
   */
  async getUsers(): Promise<any[]> {
    return this.request<any[]>('GET', '/users/');
  }

  /**
   * Get all rewards
   */
  async getRewards(): Promise<any[]> {
    return this.request<any[]>('GET', '/rewards/');
  }

  /**
   * Submit a vote
   */
  async submitVote(voteData: any): Promise<any> {
    return this.request<any>(
      'POST',
      '/votes/',
      voteData
    );
  }

  /**
   * Logout (clear token)
   */
  logout() {
    localStorage.removeItem(STORAGE_KEY_AUTH_TOKEN);
  }

  /**
   * Check if Django backend is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}

export const djangoAdapter = new DjangoBackendAdapter();
