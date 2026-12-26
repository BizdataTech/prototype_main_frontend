import { AdminProvider } from "./AdminContext";
import AdminLayout from "./AdminLayout";

export const metadata = {
  robots: { index: false, follow: false },
};

export default function Layout({ children }) {
  return (
    <AdminProvider>
      <AdminLayout>{children}</AdminLayout>
    </AdminProvider>
  );
}
