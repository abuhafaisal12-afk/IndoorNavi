import Link from "next/link";
import {
  GuidancePreview,
  InteractiveMapPreview,
  QrCheckpointPreview,
  RealtimeBookingPreview,
} from "@/components/landing/FeatureCardVisuals";
import { RoomSearchBox } from "@/components/search/RoomSearchBox";
import { PublicHeroShell } from "@/components/shell/PublicHeroShell";
import { getOptionalShellUser } from "@/lib/auth/session";
import { getCampusDirectoryCounts } from "@/lib/rooms/search";

export default async function HomePage() {
  const [user, counts] = await Promise.all([
    getOptionalShellUser(),
    getCampusDirectoryCounts(),
  ]);

  return (
    <PublicHeroShell
      activeNav="explore"
      afterHero={
        <section className="fin-ambient-bg border-t border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Explore All Features
              </h2>
              <p className="mt-2.5 text-sm text-slate-300 sm:text-base">
                Everything you need to explore to navigate FCSIT
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#1c182c]/85 p-6 shadow-xl transition hover:border-violet-400/35">
                <InteractiveMapPreview />
                <div className="mt-5 border-t border-white/10 pt-4">
                  <Link
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition hover:text-violet-200"
                    href="/navigate"
                  >
                    <span>Open interactive navigation</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#1c182c]/85 p-6 shadow-xl transition hover:border-violet-400/35">
                <QrCheckpointPreview />
                <div className="mt-5 border-t border-white/10 pt-4">
                  <Link
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition hover:text-violet-200"
                    href="/navigate"
                  >
                    <span>Scan a QR checkpoint</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <Link
                className="group rounded-3xl border border-white/12 bg-[#1c182c]/85 p-6 shadow-xl transition hover:border-violet-400/40"
                href="/navigate"
              >
                <GuidancePreview />
              </Link>

              <Link
                className="group rounded-3xl border border-white/12 bg-[#1c182c]/85 p-6 shadow-xl transition hover:border-violet-400/40"
                href="/bookings"
              >
                <RealtimeBookingPreview />
              </Link>
            </div>
          </div>

          <footer className="border-t border-white/10 bg-[#1a1529]/80 py-6 text-center text-sm font-medium text-slate-300">
            Universiti Malaya · FCSIT · FIN
          </footer>
        </section>
      }
      user={user}
    >
      <main className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16 sm:pb-28">
        <section className="fin-glass-panel max-w-2xl rounded-3xl p-6 sm:p-9">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            <span className="bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
              FCSIT
            </span>{" "}
            INDOOR NAVIGATOR
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
            Find rooms, navigate between floors, and book spaces — all in one
            place, designed for the way FCSIT moves.
          </p>

          <div className="mt-6">
            <RoomSearchBox
              buttonLabel="Search rooms"
              placeholder="Search room code, room name or facility"
              variant="hero"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-slate-100 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
              />
              <span>
                {counts.roomCount} confirmed rooms · {counts.floorCount} floors
                across Blok A &amp; B
              </span>
            </div>
            <Link
              className="text-xs font-semibold text-violet-200 underline decoration-violet-300/60 underline-offset-4 hover:text-white"
              href="/search"
            >
              Browse full directory
            </Link>
          </div>
        </section>
      </main>
    </PublicHeroShell>
  );
}
