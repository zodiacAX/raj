import type { Metadata } from 'next';
import { AdminConsole } from '@/components/sections/admin-console';
import { COMPANY_INFO } from '@/data/mcs-content';

export const metadata: Metadata = {
  title: `Admin Console | ${COMPANY_INFO.name}`,
  description: `Authorized engagement console for ${COMPANY_INFO.name}`,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}
