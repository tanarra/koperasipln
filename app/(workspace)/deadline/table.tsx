"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, Input } from "@/app/components/ui/primitives";
type Row = { id: string; name: string; letter: string; unit: string; status: string; state: string; stages: { status: string; start: string; days: number; due: string; state: string; remaining: number }[] };
const labels: Record<string, string> = { overdue: "Lewat deadline", pending: "Dalam batas waktu", done: "Selesai" };
function StatusBadge({ state }: { state: string }) { return <Badge className={`deadline-${state}`}>{labels[state]}</Badge>; }
function date(value: string) { return new Date(value).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" }); }
export default function DeadlineTable({ rows }: { rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const router = useRouter();
  useEffect(() => { const timer = setInterval(() => router.refresh(), 60000); return () => clearInterval(timer); }, [router]);
  const visible = rows.filter(row => (!filter || row.state === filter) && `${row.name} ${row.letter} ${row.unit} ${row.status}`.toLowerCase().includes(query.toLowerCase()));
  return <><div className="flex flex-wrap gap-3 mb-5">{["", "overdue", "pending", "done"].map(value => <Button key={value} variant={filter === value ? "default" : "outline"} onClick={() => setFilter(value)}>{value ? labels[value] : "Semua"} ({rows.filter(row => !value || row.state === value).length})</Button>)}</div>
    <Card><div className="table-toolbar"><Input aria-label="Cari permintaan" placeholder="Cari pengadaan, nomor surat, atau divisi..." value={query} onChange={e => setQuery(e.target.value)} /><Button variant="outline" onClick={() => router.refresh()}>Perbarui</Button></div>
      <div className="overflow-x-auto"><table className="user-table"><thead><tr><th>Permintaan / Pengadaan</th><th>Proses saat ini</th><th>Deadline</th><th>Status deadline</th><th>Riwayat proses</th></tr></thead><tbody>{visible.map(row => {
        const stage = row.stages.at(-1);
        return <tr key={row.id}><td><Link className="font-bold underline" href={`/permintaan/${row.id}`}>{row.name}</Link><p>{row.letter}</p><small>{row.unit}</small></td><td>{row.status}</td><td>{stage ? date(stage.due) : "—"}{stage && row.state !== "done" && <p><small>{stage.remaining < 0 ? `Terlambat ${-stage.remaining} hari` : stage.remaining === 0 ? "Jatuh tempo hari ini" : `Sisa ${stage.remaining} hari`}</small></p>}</td><td><StatusBadge state={row.state} /></td><td><details><summary className="cursor-pointer">Lihat {row.stages.length} proses</summary><div className="grid gap-4 mt-3">{row.stages.map((v, index) => <div key={index}><strong>{v.status === "Penagihan" ? "Proses BA dan Penagihan" : v.status}</strong><p>Mulai {date(v.start)} · {v.days} hari</p><p>Deadline {date(v.due)}</p><StatusBadge state={v.state} /></div>)}</div></details></td></tr>;
      })}</tbody></table></div>{!visible.length && <p className="empty-state">Tidak ada permintaan yang sesuai.</p>}
    </Card></>;
}
