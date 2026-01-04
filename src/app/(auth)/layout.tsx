import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - Ultra Admin',
  description: 'Authentication for Ultra Admin Dashboard',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      {children}
    </div>
  );
}
