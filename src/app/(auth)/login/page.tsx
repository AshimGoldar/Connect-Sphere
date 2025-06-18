import { LoginForm } from '@/components/auth/LoginForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - ConnectSphere',
};

export default function LoginPage() {
  return <LoginForm />;
}
