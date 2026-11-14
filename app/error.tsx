"use client";
import { Button, Card } from "./components/ui/primitives";
export default function ErrorPage({ reset }: {
    reset: () => void;
}) { return <main><Card className="empty-state"><h1 className="text-xl">Data belum dapat dimuat</h1><p className="my-4">Periksa koneksi lalu coba kembali.</p><Button onClick={reset}>Coba lagi</Button></Card></main>; }
