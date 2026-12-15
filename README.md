This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Login dan pengguna

Jalankan `npx prisma migrate deploy` lalu `npx prisma db seed` pada instalasi baru. Seed membuat akun username `admin` dengan password `12345678` dan role admin hanya jika akun belum ada; akun yang sudah ada tidak diubah. Password disimpan sebagai hash scrypt. `npm run admin:reset` tersedia untuk mereset password admin secara sengaja; seluruh sesi admin sebelumnya akan dicabut. `prisma generate` hanya menghasilkan Prisma Client dan tidak menulis data ke database. Koneksi database menggunakan `DATABASE_URL` dari `.env`.

Buka `/login`. Admin mengakses seluruh menu dan mengelola akun melalui **Kelola User** (`/users`): tambah/edit nama, username, password, role admin/pimpinan, dan status aktif. Pimpinan dapat membaca data; perubahan melalui API hanya diizinkan untuk admin. Akun nonaktif langsung kehilangan akses. Sesi berlaku delapan jam dan tombol Keluar mencabut sesi. Penggantian password mencabut seluruh sesi akun. Akun sendiri tidak dapat dinonaktifkan atau diturunkan rolenya.
