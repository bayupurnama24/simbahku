"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-8 text-center">
      <div className="max-w-sm">
        <div className="mx-auto mb-3.5 grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-xl font-extrabold text-red-800">
          !
        </div>
        <h1 className="text-xl font-extrabold text-gray-900">Terjadi kendala</h1>
        <p className="muted mt-1.5 mb-5 text-sm">Data belum dapat dimuat. Silakan coba kembali.</p>
        <button className="btn btn-primary" onClick={reset}>
          Coba lagi
        </button>
      </div>
    </div>
  );
}
