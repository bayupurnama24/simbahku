import { notFound } from "next/navigation";
import Link from "next/link";
import { DetailView } from "@/components/detail-view";
import { getBeritaAcara } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getBeritaAcara(id, true);
  if (!item) notFound();

  return (
    <>
      <Link className="mb-4 inline-block text-xs font-semibold text-red-800 hover:underline" href="/internal/berita-acara">
        ← Kembali ke daftar
      </Link>
      <DetailView item={item} privateView />
    </>
  );
}
