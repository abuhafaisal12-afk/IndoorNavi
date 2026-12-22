import Link from "next/link";
import { NavigationWorkbench } from "@/components/navigation/NavigationWorkbench";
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
  const resolvedParams = await searchParams;
  const initialStart = firstParam(resolvedParams.start);
  const initialDest =
    firstParam(resolvedParams.dest) || firstParam(resolvedParams.to);

  const result = await getNavigationData();

  if (result.error || !result.data) {
    throw new Error(
      result.error ?? "Unable to load navigation data right now.",
    );
  }

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-5 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link className="font-semibold text-sky-800 underline" href="/">
            Home
          </Link>
          <Link className="font-semibold text-sky-800 underline" href="/search">
            Room search
          </Link>
        </div>
        <Link
          className="text-sm font-semibold text-sky-800 underline"
          href="/bookings"
        >
          Book a room
        </Link>
      </div>

      <header className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          FCSIT Indoor Navigation
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Navigate campus
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Get step-by-step indoor directions across Blok A and Blok B without
          signing in.
        </p>
      </header>

      <div className="mt-8">
        <NavigationWorkbench
          data={result.data}
          initialDest={initialDest}
          initialStart={initialStart}
        />
      </div>
    </main>
  );
}
