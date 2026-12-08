import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { DetailView } from "@/components/detail-view";
import { getBeritaAcara } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getBeritaAcara(id, false);
  if (!item) notFound();

  return (
    <>
      <SiteHeader />
      <main className="page">
        <div className="container">
          <div className="mb-4">
            <Link href="/berita-acara" className="text-xs font-semibold text-red-800 hover:underline">
              ← Kembali ke daftar
            </Link>
          </div>
          <DetailView item={item} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
