import type { ReactNode } from "react";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser, requireUser } from "@/lib/auth/session";

export default async function BookingsLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireUser("/bookings");
  const user = await getOptionalShellUser();

  return <AppSidebarShell user={user}>{children}</AppSidebarShell>;
}
