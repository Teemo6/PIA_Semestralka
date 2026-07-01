import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import React, { ChangeEvent, FormEvent, useState } from 'react';
import { ApiConnection } from '../../api/ApiConnection.ts';
import { handleGoogleLogin } from '../../api/GoogleLoginLogic.ts';
import { AxiosResponse } from 'axios';

const LoginForm: React.FC = () => {
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit: (event: FormEvent) => Promise<void> = async (event: React.FormEvent) => {
    event.preventDefault();

    setError('');

    try {
      const response: AxiosResponse = await ApiConnection.post('/auth/login', { email, password });
      const token: string = response.data.access_token;
      localStorage.setItem('access_token', `Bearer ${token}`);
      ApiConnection.defaults.headers.common['Authorization'] = localStorage.getItem('access_token');
      window.location.href = '/profile';
    } catch (error) {
      setError(t('signIn.errLogin'));
      console.error('Error:', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white">
      <h2 className="text-2xl font-bold mb-4">{t('signIn.loginTitle')}</h2>
      <form className="bg-gray-100 p-6 rounded shadow-md w-full max-w-sm" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
            {t('signIn.email')}
          </label>
          <input
            type="email"
            id="email"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={email}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setEmail(e.target.value)}
            placeholder={t('signIn.email')}
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
            {t('signIn.password')}
          </label>
          <input
            type="password"
            id="password"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline"
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setPassword(e.target.value)}
            placeholder={t('signIn.password')}
            required
          />
        </div>
        {error && <p className="text-red-500 text-xs italic">{error}</p>}
        <div className="flex items-center justify-between">
          <Link to="/register" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
            {t('signIn.register')}
          </Link>
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            {t('signIn.login')}
          </button>
        </div>
        <hr className="my-4 w-full border-t border-gray-300" />
        <button
          type="button"
          className="bg-cyan-500 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full mt-4"
          onClick={handleGoogleLogin}
        >
          {t('signIn.loginGoogle')}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
