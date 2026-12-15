"use client";

import { useEffect, useState } from "react";

export type MasterItemSuggestion = {
  id: string;
  nama_item: string;
  spesifikasi_item: string;
  jenis_item: string;
  referencePrice: string;
};

type Props = {
  value: string;
  className: string;
  onChange: (value: string) => void;
  onSelect: (item: MasterItemSuggestion) => void;
};

export default function MasterItemInput({ value, className, onChange, onSelect }: Props) {
  const [suggestions, setSuggestions] = useState<MasterItemSuggestion[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const query = value.trim();
    if (!query) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/master-item?q=${encodeURIComponent(query)}`);
        const result = await response.json();
        setSuggestions(response.ok && result.success ? result.data : []);
      } catch {
        setSuggestions([]);
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [value]);

  return (
    <div className="relative">
      <input
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        className={className}
        placeholder="Ketik nama item untuk mencari master barang"
        autoComplete="off"
        required
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {suggestions.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onSelect(item);
                  setOpen(false);
                }}
                className="w-full px-4 py-2 text-left hover:bg-blue-50"
              >
                <span className="block text-sm font-semibold">{item.nama_item}</span>
                <span className="block truncate text-xs text-slate-500">
                  {item.spesifikasi_item || "Tanpa spesifikasi"}
                  {item.referencePrice ? ` · Rp ${Number(item.referencePrice).toLocaleString("id-ID")}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
