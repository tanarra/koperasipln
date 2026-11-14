import { currentUser } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import DivisionManager from "./division-manager";

export default async function DivisionsPage() {
  const user = await currentUser();
  const units = await prisma.unit_pln.findMany({ orderBy: { nama_unit: "asc" } });
  return <main className="p-6">
    <h1 className="text-2xl font-bold mb-2">Divisi</h1>
    <p className="mb-6">Daftar nama divisi dan penanggung jawab pengadaan PLN.</p>
    <DivisionManager canManage={user?.role === "admin"} units={units.map(unit => ({ id: unit.id.toString(), nama_unit: unit.nama_unit, penanggung_jawab: unit.penanggung_jawab }))} />
  </main>;
}
