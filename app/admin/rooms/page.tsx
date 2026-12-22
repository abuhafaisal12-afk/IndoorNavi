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
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          5.1 Room Management
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Manage rooms
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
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
