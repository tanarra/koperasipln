import Link from "next/link";
import prisma from "@/src/lib/prisma";
import { currentUser } from "@/src/lib/auth";
import { redirect } from "next/navigation";
import { COMPLETED_STATUS, deadlineState, normalizeStage } from "@/src/lib/deadline";
import DeadlineTable from "./table";

export default async function DeadlinePage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const [requests, settings] = await Promise.all([
    prisma.permintaan_pengadaan.findMany({ include: { unit_pln: true, status_history: { orderBy: [{ changedAt: "asc" }, { id: "asc" }] } }, orderBy: { created_at: "desc" } }),
    prisma.deadlineSetting.findMany(),
  ]);
  const now = new Date();
  const rows = requests.map(request => {
    const history = request.status_history.reduce<{ status: string; start: Date }[]>((result, entry) => {
      const status = normalizeStage(entry.status);
      if (result.at(-1)?.status !== status) result.push({ status, start: entry.changedAt });
      return result;
    }, [{ status: "Permintaan Diterima", start: request.tanggal_diterima }]);
    const current = normalizeStage(request.status);
    // Data lama tanpa riwayat memakai tanggal diterima sebagai awal perhitungan.
    if (history.at(-1)?.status !== current) history.push({ status: current, start: request.tanggal_diterima });
    const stages = history.filter(v => v.status !== COMPLETED_STATUS).map((entry, index, entries) => {
      const days = settings.find(v => v.status === entry.status)?.days ?? 3;
      const completed = current === COMPLETED_STATUS || index < entries.length - 1;
      const result = deadlineState(entry.start, days, completed, now);
      return { status: entry.status, start: entry.start.toISOString(), days, due: result.due.toISOString(), state: result.state, remaining: result.remaining };
    });
    return { id: request.id.toString(), name: request.nama_pengadaan, letter: request.nomor_surat, unit: request.unit_pln.nama_unit, status: request.status, state: current === COMPLETED_STATUS ? "done" : stages.at(-1)?.state ?? "pending", stages };
  });
  return <main className="p-6"><div className="flex flex-wrap justify-between gap-4 mb-6"><div><h1 className="text-2xl font-bold mb-2">Deadline Pengadaan</h1><p>Pantau seluruh permintaan masuk, proses berjalan, dan pengadaan selesai.</p></div>{user.role === "admin" && <Link href="/pengaturan" className="ui-button ui-button-outline">Atur deadline</Link>}</div>
    <p className="mb-5">Merah: lewat deadline · Kuning: masih dalam batas waktu · Hijau: proses selesai. Perhitungan menggunakan hari kalender (WIB).</p>
    <DeadlineTable rows={rows} />
  </main>;
}
