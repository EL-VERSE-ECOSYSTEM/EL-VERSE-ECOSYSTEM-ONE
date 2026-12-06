import type { Metadata } from 'next';
import { AuthPage } from '../../components/AuthPage';

export const metadata: Metadata = { title: 'Reset your password' };

export default function ForgotPasswordPage() {
  return <AuthPage mode="forgot-password" />;
}
