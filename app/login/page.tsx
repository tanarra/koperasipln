import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";

const features = [
  { number: "01", title: "Permintaan terpusat", description: "Catat dan kelola kebutuhan barang serta jasa dalam satu sistem." },
  { number: "02", title: "Proses terpantau", description: "Ikuti perkembangan pengadaan dan kelola referensi harga dengan mudah." },
  { number: "03", title: "Dokumen tertata", description: "Akses dokumen dan riwayat pengadaan untuk mendukung pelaporan." },
];

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await currentUser()) redirect("/");
  const { error } = await searchParams;
  return (
    <main className="login-screen">
      <header className="landing-header">
        <a className="landing-brand" href="/login" aria-label="Koperasi Karyawan Pelita, halaman utama">
          <span className="landing-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M14 2 4 14h7l-1 8L21 9h-8z" fill="currentColor" /></svg></span>
          <span><strong>Koperasi Pelita</strong><small>Karyawan PT. PLN (Persero)</small></span>
        </a>
        <a className="landing-login-link" href="#masuk">Masuk ke aplikasi <span aria-hidden="true">↗</span></a>
      </header>
      <div className="landing-content">
        <section className="landing-intro" aria-labelledby="landing-title">
          <p className="landing-eyebrow"><span /> SISTEM PENGADAAN BARANG &amp; JASA</p>
          <h1 id="landing-title">Bersama melayani.<br /><span>Pengadaan lebih tertata.</span></h1>
          <p className="landing-organization">KOPERASI KARYAWAN PELITA<br />PT. PLN (PERSERO) WILAYAH SEKTOR BANDAR LAMPUNG</p>
          <p className="landing-description">Ruang kerja digital untuk mengelola permintaan, memantau proses, dan menata dokumen pengadaan. Mendukung kerja sama yang transparan, akuntabel, dan profesional.</p>
          <div className="landing-features">{features.map(feature => (
            <article className="landing-feature" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div><h2>{feature.title}</h2><p>{feature.description}</p></div>
            </article>
          ))}</div>
          <div className="landing-values"><span>Transparan</span><span>Akuntabel</span><span>Profesional</span></div>
        </section>
        <section id="masuk" className="login-card" aria-labelledby="login-title">
          <div className="login-brand"><span aria-hidden="true" /> AKSES APLIKASI</div>
          <h2 id="login-title">Selamat datang</h2>
          <p>Masuk untuk mengelola pengadaan bersama Koperasi Karyawan Pelita.</p>
          {error && <p role="alert" className="auth-error">Username atau password salah, atau akun tidak aktif.</p>}
          <form action="/api/auth/login" method="post" className="auth-form">
            <label>Username<input name="username" autoComplete="username" placeholder="Masukkan username" maxLength={50} required /></label>
            <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Masukkan password" maxLength={128} required /></label>
            <button type="submit" className="auth-submit">Masuk ke aplikasi <span aria-hidden="true">→</span></button>
          </form>
          <small>Gunakan akun yang diberikan oleh administrator. Hubungi administrator jika mengalami kendala masuk.</small>
          <div className="login-card-footer">Koperasi Karyawan Pelita<span>Bandar Lampung</span></div>
        </section>
      </div>
      <footer className="landing-footer"><span>Koperasi Karyawan Pelita · PT. PLN (Persero)</span><span>Wilayah Sektor Bandar Lampung</span></footer>
    </main>
  );
}
