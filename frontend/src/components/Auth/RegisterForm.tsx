import React, { ChangeEvent, FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { handleGoogleLogin } from '../../api/GoogleLoginLogic.ts';
import { ApiConnection } from '../../api/ApiConnection.ts';

const RegisterForm: React.FC = () => {
  const { t } = useTranslation();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isInvestigator, setIsInvestigator] = useState(false);

  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    passwordConfirm: '',
  });

  const validateForm: () => boolean = (): boolean => {
    const newErrors: any = {};
    let isValid: boolean = true;

    if (!firstName) {
      newErrors.firstName = t('signIn.firstNameRequired');
      isValid = false;
    }
    if (!lastName) {
      newErrors.lastName = t('signIn.lastNameRequired');
      isValid = false;
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = t('signIn.validEmailRequired');
      isValid = false;
    }
    if (!password) {
      newErrors.password = t('signIn.passwordRequired');
      isValid = false;
    }
    if (password !== passwordConfirm) {
      newErrors.passwordConfirm = t('signIn.passwordsDoNotMatch');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit: (event: FormEvent) => Promise<void> = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = {
      firstName,
      lastName,
      email,
      password,
      isInvestigator,
    };

    try {
      await ApiConnection.post('/users', formData);
      alert('Success: Account created, you can log in now');
      window.location.href = '/login';
    } catch (error) {
      alert('Error:' + error);
      console.error('Error:', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white">
      <h2 className="text-2xl font-bold mb-4">{t('signIn.registerTitle')}</h2>
      <form className="bg-gray-100 p-6 rounded shadow-md w-full max-w-sm" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="firstName">
            {t('signIn.firstName')}
          </label>
          <input
            type="text"
            id="firstName"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={firstName}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setFirstName(e.target.value)}
            placeholder={t('signIn.firstName')}
            required
          />
          {errors.firstName && <p className="text-red-500 text-xs">{errors.firstName}</p>}
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="lastName">
            {t('signIn.lastName')}
          </label>
          <input
            type="text"
            id="lastName"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={lastName}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setLastName(e.target.value)}
            placeholder={t('signIn.lastName')}
            required
          />
          {errors.lastName && <p className="text-red-500 text-xs">{errors.lastName}</p>}
        </div>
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
          {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
            {t('signIn.password')}
          </label>
          <input
            type="password"
            id="password"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setPassword(e.target.value)}
            placeholder={t('signIn.password')}
            required
          />
          {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
        </div>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="passwordConfirm">
            {t('signIn.passwordConfirm')}
          </label>
          <input
            type="password"
            id="passwordConfirm"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            value={passwordConfirm}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setPasswordConfirm(e.target.value)}
            placeholder={t('signIn.passwordConfirm')}
            required
          />
          {errors.passwordConfirm && <p className="text-red-500 text-xs">{errors.passwordConfirm}</p>}
        </div>
        <div className="mb-6 flex items-center justify-center">
          <input
            type="checkbox"
            id="isInvestigator"
            className="mr-2"
            checked={isInvestigator}
            onChange={(e: ChangeEvent<HTMLInputElement>): void => setIsInvestigator(e.target.checked)}
          />
          <label htmlFor="isInvestigator" className="text-gray-700 font-semibold">
            {t('signIn.isInvestigator')}
          </label>
        </div>
        <div className="flex items-center justify-between">
          <Link to="/login" className="inline-block align-baseline font-bold text-sm text-blue-500 hover:text-blue-800">
            {t('signIn.login')}
          </Link>
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
          >
            {t('signIn.register')}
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

export default RegisterForm;
