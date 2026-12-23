import { NavigationWorkbench } from "@/components/navigation/NavigationWorkbench";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser } from "@/lib/auth/session";
import { getNavigationData } from "@/lib/routing/queries";

type NavigatePageProps = {
  searchParams: Promise<{
    start?: string | string[];
    dest?: string | string[];
    to?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? "";
  }
  return value?.trim() ?? "";
}

export default async function NavigatePage({
  searchParams,
}: NavigatePageProps) {
  const [resolvedParams, user, result] = await Promise.all([
    searchParams,
    getOptionalShellUser(),
    getNavigationData(),
  ]);

  const initialStart = firstParam(resolvedParams.start);
  const initialDest =
    firstParam(resolvedParams.dest) || firstParam(resolvedParams.to);

  if (result.error || !result.data) {
    throw new Error(
      result.error ?? "Unable to load navigation data right now.",
    );
  }

  return (
    <AppSidebarShell user={user}>
      <div className="space-y-6">
        <header>
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
            3.0 FCSIT Indoor Navigation
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Indoor map &amp; directions
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Get step-by-step indoor directions across Blok A and Blok B without
            signing in, or scan a nearby faculty QR checkpoint.
          </p>
        </header>

        <NavigationWorkbench
          data={result.data}
          initialDest={initialDest}
          initialStart={initialStart}
        />
      </div>
    </AppSidebarShell>
  );
}
