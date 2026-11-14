export const DEADLINE_STAGES = [
  "Permintaan Diterima", "Proses Referensi Harga", "Referensi Harga Selesai",
  "Penawaran Dibuat", "Penawaran Dikirim", "Penawaran Disetujui",
  "Proses Belanja Barang/Jasa", "Pengadaan Siap Dikirim",
] as const;
export const COMPLETED_STATUS = "Pengadaan Telah Selesai";
export function normalizeStage(status: string) {
  if (status === "Surat Terkirim") return "Penawaran Dikirim";
  if (status === "Penawaran Harga Dibuat") return "Penawaran Dibuat";
  return status;
}
const DAY = 86400000;
function jakartaDay(date: Date) {
  return Math.floor((date.getTime() + 7 * 3600000) / DAY);
}
export function deadlineState(start: Date, days: number, completed: boolean, now = new Date()) {
  const remaining = jakartaDay(start) + days - jakartaDay(now);
  return {
    due: new Date((jakartaDay(start) + days) * DAY),
    remaining,
    state: completed ? "done" : remaining < 0 ? "overdue" : "pending",
  };
}
