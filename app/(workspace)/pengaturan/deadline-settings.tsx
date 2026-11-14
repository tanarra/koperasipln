"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input } from "@/app/components/ui/primitives";

export default function DeadlineSettings({ initial }: { initial: { status: string; days: number }[] }) {
  const [settings, setSettings] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <Card className="p-6 mb-8"><h2 className="text-xl font-bold mb-2">Deadline setiap proses</h2>
    <p className="mb-4">Hari kalender sejak masuk tahap, sampai akhir tanggal deadline (WIB). Nilai awal 3 hari. Perubahan berlaku juga untuk permintaan yang sedang berjalan.</p>
    <form onSubmit={async e => {
      e.preventDefault(); setBusy(true); setMessage("");
      try {
        const response = await fetch("/api/deadline-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setMessage("Pengaturan deadline berhasil disimpan."); router.refresh();
      } catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menyimpan pengaturan."); }
      finally { setBusy(false); }
    }}><div className="grid gap-4 sm:grid-cols-2 mb-5">{settings.map((item, index) => <label key={item.status} className="grid gap-2">{item.status} (hari)
      <Input type="number" required min={1} max={3650} step={1} value={item.days} disabled={busy} onChange={e => setSettings(settings.map((v, i) => i === index ? { ...v, days: Number(e.target.value) } : v))} />
    </label>)}</div><Button disabled={busy} type="submit">{busy ? "Menyimpan..." : "Simpan deadline"}</Button><p role="status" className="mt-3">{message}</p></form>
  </Card>;
}
