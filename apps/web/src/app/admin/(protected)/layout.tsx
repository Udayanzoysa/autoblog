import { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/AdminShell';
import { AuthProvider } from '@/components/admin/AuthProvider';

export const metadata = {
  title: 'AutoBlog Admin',
  robots: { index: false, follow: false },
};

export default function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  );
}
