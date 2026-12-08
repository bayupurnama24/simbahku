import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-8 text-center">
      <div className="max-w-sm">
        <span className="eyebrow">Error 404</span>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">Data tidak ditemukan</h1>
        <p className="muted mt-2 mb-5 text-sm">Halaman atau berita acara yang Anda cari tidak tersedia.</p>
        <Link className="btn btn-primary" href="/">
          Kembali ke dashboard
        </Link>
      </div>
    </main>
  );
}
