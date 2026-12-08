import { BeritaForm } from "@/components/record-forms";

export default function Page() {
  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Data baru</span>
          <h1 className="page-title">Tambah Berita Acara</h1>
          <p className="page-subtitle">Lengkapi identitas dokumen. Poin rencana dapat ditambahkan setelah data disimpan.</p>
        </div>
      </div>
      <BeritaForm />
    </>
  );
}
