"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/primitives";
type Confirmation = {
    message: string;
    resolve: (result: boolean) => void;
};
export function confirmAction(message: string): Promise<boolean> { return new Promise(resolve => window.dispatchEvent(new CustomEvent("pln-confirm", { detail: { message, resolve } }))); }
export function notify(message: string) { window.dispatchEvent(new CustomEvent("pln-toast", { detail: message })); }
export default function Feedback() {
    const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
    const [toast, setToast] = useState("");
    const dialog = useRef<HTMLDialogElement>(null);
    const pending = useRef<Confirmation | null>(null);
    useEffect(() => { const confirm = (event: Event) => { const request = (event as CustomEvent<Confirmation>).detail; if (pending.current) {
        request.resolve(false);
        return;
    } pending.current = request; setConfirmation(request); dialog.current?.showModal(); }; const toast = (event: Event) => setToast((event as CustomEvent<string>).detail); window.addEventListener("pln-confirm", confirm); window.addEventListener("pln-toast", toast); return () => { window.removeEventListener("pln-confirm", confirm); window.removeEventListener("pln-toast", toast); pending.current?.resolve(false); }; }, []);
    useEffect(() => { if (!toast)
        return; const timer = setTimeout(() => setToast(""), 5000); return () => clearTimeout(timer); }, [toast]);
    function finish(value: boolean) { pending.current?.resolve(value); pending.current = null; setConfirmation(null); dialog.current?.close(); }
    return <><dialog ref={dialog} className="confirmation" aria-labelledby="confirm-title" aria-describedby="confirm-description" onCancel={e => { e.preventDefault(); finish(false); }}><h2 id="confirm-title">Konfirmasi tindakan</h2><p id="confirm-description">{confirmation?.message}</p><div className="confirmation-actions"><Button variant="outline" autoFocus onClick={() => finish(false)}>Batal</Button><Button onClick={() => finish(true)}>Ya, lanjutkan</Button></div></dialog>{toast && <div className="toast-region" role="status">{toast}</div>}</>;
}
