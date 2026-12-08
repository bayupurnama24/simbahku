import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { PublicDashboard } from "@/components/public-dashboard";
import { getBeritaAcaraList } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await getBeritaAcaraList(true);
  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Kelola data</span>
          <h1 className="page-title">Berita Acara</h1>
          <p className="page-subtitle">Tambah, perbarui, dan pantau seluruh dokumen pleno.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <a className="btn btn-secondary" href="/api/export">
            <Download size={15} />
            Export CSV
          </a>
          <Link className="btn btn-primary" href="/admin/berita-acara/create">
            <Plus size={15} />
            Tambah
          </Link>
        </div>
      </div>
      <PublicDashboard compact items={items} basePath="/admin/berita-acara" />
    </>
  );
}
