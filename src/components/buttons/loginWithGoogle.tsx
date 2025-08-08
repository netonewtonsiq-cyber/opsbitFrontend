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
          loginWithGoogle({ token: credentialResponse?.credential || '' });
        }}
        onError={() => {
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
