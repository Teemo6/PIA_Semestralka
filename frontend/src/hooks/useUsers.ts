import { UserReturn } from '../interfaces/UserReturn.ts';
import { useEffect, useState } from 'react';
import { ApiConnection } from '../api/ApiConnection.ts';
import { AxiosResponse } from 'axios';

export interface FetchUsers {
  user: UserReturn[];
  error: string | null;
  loading: boolean;
}

export const useUsers: () => FetchUsers = (): FetchUsers => {
  const [user, setUser] = useState<UserReturn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect((): void => {
    const fetchUser: () => Promise<void> = async (): Promise<void> => {
      try {
        const token: string | null = localStorage.getItem('access_token');
        const headers: { Authorization?: string } = token ? { Authorization: token } : {};
        const response: AxiosResponse = await ApiConnection.get('/users', { headers });
        if (!response.data) {
          setError('Failed to fetch user data');
        }
        setUser(response.data);
      } catch {
        setError('Failed to fetch user data');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return { user, error, loading };
};
