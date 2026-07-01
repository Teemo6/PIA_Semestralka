export const handleGoogleLogin: () => void = (): void => {
  window.location.href = 'http://localhost:3000/v1/auth/google/login';
};
