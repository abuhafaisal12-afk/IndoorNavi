import { AdminRoomsManager } from "@/components/admin/AdminRoomsManager";
import { getAdminRoomsAndFloors } from "@/lib/admin/queries";

export default async function AdminRoomsPage() {
  const result = await getAdminRoomsAndFloors();

  if (result.error || !result.data) {
    throw new Error(result.error ?? "Unable to load rooms for administration.");
  }

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
          5.1 Room Management
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Manage rooms
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">
          Add confirmed rooms or update bilingual names, floor assignments,
          types, capacity, facilities, and booking eligibility.
        </p>
      </section>

      <AdminRoomsManager
        floors={result.data.floors}
        rooms={result.data.rooms}
      />
    </div>
  );
}
