import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import PegawaiManager from "./pegawai-manager";
import DeadlineSettings from "./deadline-settings";
import { DEADLINE_STAGES } from "@/src/lib/deadline";

export default async function PengaturanPage() {
  const user = await currentUser();
  if (user?.role !== "admin") redirect("/");
  const pegawai = await prisma.pegawai.findMany({ orderBy: { nama: "asc" } });
  const settings = await prisma.deadlineSetting.findMany();
  return <main className="p-6">
    <h1 className="mb-6 text-2xl font-bold">Pengaturan</h1>
    <DeadlineSettings initial={DEADLINE_STAGES.map(status => ({ status, days: settings.find(v => v.status === status)?.days ?? 3 }))} />
    <h1 className="mb-2 text-2xl font-bold">Pengaturan Pegawai</h1>
    <p className="mb-6">Centang satu pejabat penanda tangan untuk surat penawaran. Pilihan baru menggantikan pejabat sebelumnya.</p>
    <PegawaiManager pegawai={pegawai} />
  </main>;
}
