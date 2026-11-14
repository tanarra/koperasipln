# Frontend modernization

Implementasi dilakukan pada proyek Next.js yang ada. API, Prisma schema, database, payload, dan aturan perpindahan status dipertahankan.

## Perubahan

- Layout aplikasi bersama: sidebar dapat diciutkan, drawer mobile, header, breadcrumb, menu workspace, tautan lewati navigasi, dan light/dark mode tersimpan di browser.
- Token desain dan komponen reusable untuk tombol, kartu, input, badge, skeleton, kontrol tabel, dialog, serta notifikasi.
- Dashboard: statistik database asli, tren permintaan enam bulan, aktivitas dari ProcurementStatusHistory, monitoring dan akses cepat. Grafik dan aktivitas contoh dihapus.
- Daftar permintaan: pencarian, filter jenis, pengurutan nomor surat, ukuran halaman, pagination, empty state, dan menu aksi Detail/Edit/Hapus.
- Monitoring: pengurutan dan pagination ditambahkan setelah filter yang sudah ada; handler status dan aksi dipertahankan.
- Dialog konfirmasi native browser diganti dialog aplikasi dengan fokus modal dan dukungan Escape. Alert sukses edit diganti notifikasi.
- Form: asosiasi label dengan kontrol, fokus keyboard, gaya invalid/disabled, serta token tampilan bersama. Validasi dan payload yang sudah ada dipertahankan.
- Loading dan error boundary, gaya responsif, reduced motion dan print.

## Pemeriksaan

Komponen baru dan halaman dashboard/daftar permintaan lolos ESLint. `npx tsc --noEmit` tidak melaporkan error frontend, tetapi gagal pada error API yang sudah ada:

- app/api/monitoring/[id]/surat-penawaran/route.ts:284: akses `ProcurementStatusHistory` tidak sesuai nama delegate Prisma `procurementStatusHistory`.
- app/api/permintaan/[id]/belanja/route.ts:249: parameter implicit any.
- app/api/permintaan/[id]/surat-penawaran/route.ts:43,47: BigInt literal dengan target TypeScript ES2017.

Lint seluruh proyek gagal pada temuan lama: explicit any di API, set-state-in-effect pada pemuatan data frontend, dan dua dependency hook warnings. Pemeriksaan tidak dinonaktifkan untuk menyembunyikan kegagalan.

`npm run build` gagal mengunduh font Geist dan Geist Mono dari Google Fonts karena koneksi keluar terblokir. Font bawaan proyek tetap dipertahankan. Setelah akses font tersedia, error TypeScript API di atas juga perlu diselesaikan sebelum build dinyatakan bersih.

Tidak tersedia alat browser untuk pengujian visual desktop/tablet/mobile atau end-to-end. Layout breakpoint telah diimplementasikan, tetapi pengujian interaksi dengan database dan unggahan belum diverifikasi melalui browser.

## Stack yang belum terpenuhi

Instalasi shadcn/ui, Lucide React, TanStack Table, dan Recharts gagal: registry npm mengembalikan ECONNREFUSED pada proxy lingkungan. Dependensi tidak ditambahkan dalam keadaan rusak. Implementasi saat ini memakai React, Tailwind CSS, SVG, serta dialog HTML; komponen ini bukan shadcn/ui dan tabel/grafik ini bukan TanStack/Recharts.

Ketika registry tersedia, pasang dependensi tersebut dan migrasikan implementasi komponen reusable dengan tetap mempertahankan kontrak props serta handler. Belum ada components.json karena shadcn belum terpasang.

Menu /units, /dokumen, /laporan, dan /pengaturan sudah ditautkan oleh dashboard sebelumnya, tetapi belum mempunyai halaman implementasi pada proyek yang diberikan. Tautan dipertahankan agar menu tidak dihapus; fitur tersebut belum dianggap selesai.
