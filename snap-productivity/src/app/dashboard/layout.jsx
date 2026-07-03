import Sidebar from "@/components/shared/Sidebar";
import AuthProvider from "@/components/shared/AuthProvider";

export default function DashboardLayout({ children }) {
  return (
    <AuthProvider>
      <div className="snap-layout">
        <Sidebar />
        {children}
      </div>
    </AuthProvider>
  );
}
