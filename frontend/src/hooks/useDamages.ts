import { useEffect, useState } from 'react';
import { ApiConnection } from '../api/ApiConnection.ts';
import { DamageStateReturn } from '../interfaces/DamageStateReturn.ts';
import { AxiosResponse } from 'axios';
import { DamageReturn } from '../interfaces/DamageReturn.ts';

export interface FetchDamages {
  damages: (DamageReturn | DamageStateReturn)[];
  error: string | null;
  loading: boolean;
}

export const useDamages: () => FetchDamages = (): FetchDamages => {
  const [damages, setDamages] = useState<(DamageReturn | DamageStateReturn)[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect((): void => {
    const fetchDamages: () => Promise<void> = async (): Promise<void> => {
      setLoading(true);
      try {
        const token: string | null = localStorage.getItem('access_token');
        const headers: { Authorization?: string } = token ? { Authorization: token } : {};
        const response: AxiosResponse = await ApiConnection.get('/damages', { headers });
        setDamages(response.data);
      } catch {
        setError('Failed to fetch damages');
      } finally {
        setLoading(false);
      }
    };

    fetchDamages();
  }, []);

  return { damages, error, loading };
};
