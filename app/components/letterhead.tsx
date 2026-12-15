import Image from "next/image";

export default function Letterhead({ imageUrl }: { imageUrl: string | null }) {
  return (
    <div className="letterhead grid w-full grid-cols-[32mm_minmax(0,1fr)] items-center gap-2 text-center leading-tight" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
      <div className="letterhead-logo flex h-[34mm] items-center justify-center">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt="Logo Koperasi Konsumen Karyawan PLN Pelita"
            width={240}
            height={240}
            unoptimized
            className="h-full w-full object-contain"
          />
        )}
      </div>
      <div className="letterhead-copy">
        <p className="letterhead-name text-[10px] font-bold uppercase sm:text-xs">
          KOPERASI KONSUMEN KARYAWAN PLN
        </p>
        <p className="letterhead-title my-0.5 text-2xl font-extrabold tracking-wide sm:text-3xl">
          PELITA
        </p>
        <p className="letterhead-address text-[9px] sm:text-[10px]">
          Jln. Raden Gunawan Blok D No.01 Sukamaju Rajabasa Bandar Lampung
        </p>
        <p className="letterhead-email text-[9px] italic sm:text-[10px]">
          Email : kopkarpelita@ymail.com
        </p>
      </div>
    </div>
  );
}
