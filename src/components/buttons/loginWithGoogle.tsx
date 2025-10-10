import { analytics } from '@/lib/analytics';
import { useAuthStore } from '@/store';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { toast } from 'sonner';

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

const LoginWithGoogle = () => {
  const { loginWithGoogle } = useAuthStore();

  return (
    <GoogleOAuthProvider clientId={googleClientId || ''}>
      <GoogleLogin
        onSuccess={(credentialResponse) => {
          analytics.engagement.buttonClick('google_login', 'login_page');
          analytics.action('login_success', { method: 'google' });
          loginWithGoogle({ token: credentialResponse?.credential || '' });
        }}
        onError={() => {
          analytics.engagement.buttonClick('google_login_error', 'login_page');
          analytics.error('google_login_error', 'Failed to authenticate with Google');
          toast.error('Erro ao fazer login com Google');
        }}
        containerProps={{
          className: 'w-full h-full text-gray-700 rounded-full justify-center items-center flex',
        }}
        logo_alignment="center"
        shape="circle"
        size="large"
        width={320}
        text="continue_with"
        theme="outline"
        type="standard"
      />
    </GoogleOAuthProvider>
  );
};

export default LoginWithGoogle;
