import type { ReactNode } from "react";
import { SidebarNavClient } from "@/components/shell/SidebarNavClient";
import { getOptionalShellUser, type ShellUser } from "@/lib/auth/session";

type AppSidebarShellProps = {
  children: ReactNode;
  user?: ShellUser | null;
};

export async function AppSidebarShell({
  children,
  user,
}: AppSidebarShellProps) {
  const resolvedUser = user === undefined ? await getOptionalShellUser() : user;

  return <SidebarNavClient user={resolvedUser}>{children}</SidebarNavClient>;
}
