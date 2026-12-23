import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser, requireAdmin } from "@/lib/auth/session";

export default async function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireAdmin();
  const user = await getOptionalShellUser();

  return (
    <AppSidebarShell user={user}>
      <div className="space-y-6">
        <AdminNav />
        {children}
      </div>
    </AppSidebarShell>
  );
}
