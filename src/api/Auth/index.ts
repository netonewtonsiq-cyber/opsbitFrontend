import { API } from '@/api/index';

interface RegisterProps {
  email: string;
  password: string;
  name: string;
  phone: string;
  agreeToContact: boolean;
}

const register = (body: RegisterProps) => API.post('/auth/register', body);

interface LoginProps {
  email: string;
  password: string;
}

const login = (body: LoginProps) => API.post('/auth/login', body);

const loginWithGoogle = (body: { token: string }) => API.post('/auth/login/google', body);

interface ForgotPasswordProps {
  email: string;
}

const forgotPassword = (body: ForgotPasswordProps) => API.post('/auth/forgot-password', body);

interface ResetPasswordProps {
  email: string;
  password: string;
  token: string;
}

const resetPassword = (body: ResetPasswordProps) => API.post('/auth/reset-password', body);

const AuthAPI = {
  login,
  loginWithGoogle,
  register,
  forgotPassword,
  resetPassword,
};

export default AuthAPI;
