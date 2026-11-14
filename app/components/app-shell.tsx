"use client";
import Feedback from "./feedback";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "./ui/primitives";
const navigation = [
    { href: "/", label: "Dashboard", icon: "overview" },
    { href: "/permintaan/tambah", label: "Permintaan Pengadaan PLN", icon: "plus" },
    { href: "/permintaan", label: "Daftar Permintaan", icon: "list" },
    { href: "/monitoring", label: "Referensi Harga", icon: "chart" },
    { href: "/deadline", label: "Deadline", icon: "chart" },
    { href: "/units", label: "Divisi", icon: "building" },
    { href: "/dokumen", label: "Dokumen", icon: "file" },
    { href: "/laporan", label: "Laporan", icon: "chart" },
    { href: "/pengaturan", label: "Pengaturan", icon: "settings" },
];
export function Icon({ name, className = "" }: {
    name: string;
    className?: string;
}) {
    const paths: Record<string, React.ReactNode> = {
        overview: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
        list: <><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></>,
        plus: <path d="M12 5v14M5 12h14"/>, menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
        chart: <><path d="M3 3v18h18M7 15l4-5 4 3 6-8"/></>,
        file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5"/></>,
        building: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-6h4v6"/></>,
        settings: <><circle cx="12" cy="12" r="3"/><path d="m9 3 1 2h4l1-2 3 2-1 3 2 3h2v3h-2l-2 3 1 2-3 2-1-2h-4l-1 2-3-2 1-2-2-3H3v-3h2l2-3-1-3z"/></>,
        moon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>, bolt: <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>, close: <path d="m6 6 12 12M6 18 18 6"/>,
    };
    return <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.file}</svg>;
}
export default function AppShell({ children, user }: {
    user: { nama: string; role: string };
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [mobile, setMobile] = useState(false);
    const [collapsed, setCollapsed] = useState(false);
    const [dark, setDark] = useState(false);
    useEffect(() => { const enabled = localStorage.getItem("pln-theme") === "dark" || (!localStorage.getItem("pln-theme") && matchMedia("(prefers-color-scheme: dark)").matches); document.documentElement.classList.toggle("dark", enabled); }, []);
    useEffect(() => { if (!mobile)
        return; const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; const close = (event: KeyboardEvent) => { if (event.key === "Escape")
        setMobile(false); }; window.addEventListener("keydown", close); return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", close); }; }, [mobile]);
    const title = pathname === "/dokumen" ? "Dokumen" : pathname === "/deadline" ? "Deadline Pengadaan" : pathname === "/laporan" ? "Laporan Pengadaan" : pathname === "/pengaturan" ? "Pengaturan" : pathname === "/units" ? "Divisi" : pathname === "/users" ? "Kelola User" : pathname === "/" ? "Dashboard" : pathname.includes("tambah") ? "Tambah Permintaan" : pathname.includes("surat-penawaran") ? "Surat Penawaran" : pathname.includes("referensi-harga") ? "Referensi Harga" : pathname.includes("belanja") ? "Checklist Belanja" : pathname.includes("edit") ? "Edit Permintaan" : pathname === "/monitoring" ? "Monitoring Pengadaan" : pathname === "/permintaan" ? "Daftar Permintaan" : "Detail Pengadaan";
    function toggleTheme() { const enabled = !document.documentElement.classList.contains("dark"); setDark(enabled); document.documentElement.classList.toggle("dark", enabled); localStorage.setItem("pln-theme", enabled ? "dark" : "light"); }
    return <div className={`app-shell ${collapsed ? "is-collapsed" : ""}`}>
    <Feedback /><a className="skip-link" href="#page-content">Langsung ke konten</a>
    {mobile && <button className="sidebar-backdrop" aria-label="Tutup navigasi" onClick={() => setMobile(false)}/>}
    <aside className={`app-sidebar ${mobile ? "is-open" : ""}`} aria-label="Navigasi utama">
    <Link href="/" className="brand"><span className="brand-mark"><Icon name="bolt"/></span><span className="sidebar-label"><strong>PLN <span>Koperasi</span></strong><small>Karyawan Pelita · Bandar Lampung</small></span></Link>
    <p className="nav-caption sidebar-label">WORKSPACE</p><nav>{[...navigation.filter(item => user.role === "admin" || !["/permintaan/tambah", "/pengaturan"].includes(item.href)), ...(user.role === "admin" ? [{ href: "/users", label: "Kelola User", icon: "settings" }] : [])].map((item, index) => <div key={item.href}>{index === 4 && <p className="nav-caption sidebar-label">MANAJEMEN</p>}<Link title={item.label} onClick={() => setMobile(false)} href={item.href} aria-current={(pathname === item.href || item.href === "/monitoring" && pathname.startsWith("/monitoring/")) ? "page" : undefined} className="nav-item"><Icon name={item.icon}/><span className="sidebar-label">{item.label}</span></Link></div>)}</nav>
    <div className="sidebar-footer"><span className="workspace-dot"/><span className="sidebar-label">Pengadaan barang & jasa<small>PLN · Koperasi</small></span></div></aside>
    <div className="app-workspace"><header className="app-header"><div className="header-left"><Button variant="ghost" aria-label="Buka navigasi" className="mobile-toggle" onClick={() => setMobile(true)}><Icon name="menu"/></Button><Button variant="ghost" aria-label="Ciutkan atau perluas sidebar" className="desktop-toggle" onClick={() => setCollapsed(!collapsed)}><Icon name="menu"/></Button><div><div className="breadcrumb"><Link href="/">Workspace</Link><span>/</span><span>{title}</span></div><p className="header-title">{title}</p></div></div><div className="header-actions"><Button variant="ghost" aria-label="Ganti tema terang atau gelap" aria-pressed={dark} onClick={toggleTheme}><Icon name="moon"/></Button><details className="profile-menu"><summary><span className="avatar">PK</span><span className="profile-name">{user.nama}<small>{user.role === "admin" ? "Admin" : "Pimpinan"}</small></span><span>?</span></summary><div className="profile-popover"><p>Workspace pengadaan</p>{user.role === "admin" && <Link href="/users">Kelola User</Link>}<form action="/api/auth/logout" method="post"><button type="submit">Keluar</button></form><button onClick={toggleTheme}>Ganti tampilan</button></div></details></div></header><div id="page-content" className="page-content">{children}</div><footer className="app-footer">Sistem Pengadaan PLN – Koperasi <span>Transparan. Akuntabel. Profesional.</span></footer></div></div>;
}


