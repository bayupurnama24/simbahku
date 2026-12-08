import Link from "next/link";
import { CalendarDays, ExternalLink, FileCheck2, Target, UserRound } from "lucide-react";
import { PJ_LABEL, STATUS_PROGRESS } from "@/lib/constants";
import { averageProgress, formatDate } from "@/lib/utils";
import type { BeritaAcaraData } from "@/types";
import { DeadlineBadge, StatusBadge } from "@/components/status-badge";

export function DetailView({
  item,
  privateView = false,
  admin = false,
}: {
  item: BeritaAcaraData;
  privateView?: boolean;
  admin?: boolean;
}) {
  const progress = averageProgress(item.poinRencana);

  return (
    <div className="detail-grid">
      <main>
        <section className="card p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">{item.nomor}</span>
          </div>
          <h1 className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-gray-900 sm:text-2xl">
            {item.nama}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-gray-600">
            {item.deskripsi || "Tidak ada ringkasan tambahan."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-gray-100 pt-3.5 text-xs font-medium text-gray-600">
            <span className="flex items-center gap-1.5">
              <CalendarDays size={15} className="text-gray-400" />
              {formatDate(item.tanggal)}
            </span>
            <span>{item.poinRencana.length} poin rencana</span>
          </div>
        </section>

        <div className="mt-4 point-list">
          {item.poinRencana.map((point, index) => (
            <article className="card point" key={point.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="eyebrow">Poin {index + 1}</span>
                  <h3 className="mt-1.5 text-base font-bold leading-snug text-gray-900">{point.detailPoin}</h3>
                </div>
                {admin && (
                  <Link className="btn btn-secondary shrink-0 px-3 py-1.5 text-xs" href={"/admin/poin/" + point.id + "/edit"}>
                    Edit
                  </Link>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <StatusBadge status={point.status} />
                <DeadlineBadge point={point} />
              </div>

              <div className="mt-3 progress">
                <span style={{ width: STATUS_PROGRESS[point.status] + "%" }} />
              </div>

              <div className="point-meta">
                <div>
                  <span className="label flex items-center gap-1.5">
                    <Target size={14} className="text-gray-400" />
                    Target pelaksanaan
                  </span>
                  <strong className="text-sm font-semibold text-gray-900">{formatDate(point.targetPelaksanaan)}</strong>
                </div>
                <div>
                  <span className="label flex items-center gap-1.5">
                    <UserRound size={14} className="text-gray-400" />
                    Penanggung jawab
                  </span>
                  <strong className="text-sm font-semibold leading-snug text-gray-900">
                    {PJ_LABEL[point.penanggungJawab]}
                  </strong>
                </div>
                <div className="span-2">
                  <span className="label flex items-center gap-1.5">
                    <FileCheck2 size={14} className="text-gray-400" />
                    Indikator output
                  </span>
                  <p className="text-sm leading-relaxed text-gray-700">{point.indikatorOutput}</p>
                </div>

                {privateView && (
                  <>
                    <div className="span-2 rounded-xl border border-gray-100 bg-gray-50/80 p-3.5">
                      <span className="label">Catatan internal</span>
                      <p className="mb-0 text-sm leading-relaxed text-gray-700">
                        {point.catatan || "Tidak ada catatan."}
                      </p>
                    </div>
                    <div className="span-2">
                      <span className="label">Evidence ({point.evidence?.length || 0})</span>
                      {point.evidence?.length ? (
                        <div className="grid gap-2">
                          {point.evidence.map((ev) => (
                            <a
                              key={ev.id}
                              className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-800 transition hover:border-red-300 hover:text-red-900"
                              target="_blank"
                              rel="noreferrer"
                              href={ev.evidenceUrl}
                            >
                              <span className="leading-snug">{ev.judul}</span>
                              <ExternalLink size={14} className="shrink-0 text-gray-400" />
                            </a>
                          ))}
                        </div>
                      ) : (
                        <p className="muted text-xs">Belum ada evidence.</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>

      <aside>
        <section className="card p-5">
          <span className="eyebrow">Ringkasan progres</span>
          <div className="my-2.5 text-4xl font-extrabold tracking-tight text-gray-900">{progress}%</div>
          <div className="progress">
            <span style={{ width: progress + "%" }} />
          </div>
          <p className="muted mt-3 text-xs leading-relaxed">
            Rata-rata dihitung dari bobot status seluruh poin aktif.
          </p>

          {(privateView && item.dokumenUrl) || admin ? (
            <div className="mt-4 grid gap-2">
              {privateView && item.dokumenUrl && (
                <a className="btn btn-primary w-full" href={item.dokumenUrl} target="_blank" rel="noreferrer">
                  Buka dokumen <ExternalLink size={15} />
                </a>
              )}
              {admin && (
                <>
                  <Link className="btn btn-secondary w-full" href={"/admin/berita-acara/" + item.id + "/edit"}>
                    Edit berita acara
                  </Link>
                  <Link className="btn btn-secondary w-full" href={"/admin/berita-acara/" + item.id + "/poin/create"}>
                    Tambah poin
                  </Link>
                </>
              )}
            </div>
          ) : null}
        </section>

        {!privateView && (
          <div className="notice mt-3.5">
            Dokumen, evidence, dan catatan hanya tersedia bagi pengguna internal yang berwenang.
          </div>
        )}
      </aside>
    </div>
  );
}
