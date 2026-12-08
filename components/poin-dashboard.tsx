"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Clock3, ExternalLink, FileCheck2, Search, UserRound, XCircle } from "lucide-react";
import { BULAN, PJ_LABEL, STATUS_LABEL } from "@/lib/constants";
import { averageProgress, deadlineState, formatDate } from "@/lib/utils";
import type { BeritaAcaraData, PenanggungJawab, PoinData, StatusPoin } from "@/types";
import { DeadlineBadge, StatusBadge } from "@/components/status-badge";
import { STAT_THEME } from "@/lib/theme";

type PoinRow = PoinData & {
  beritaAcaraId: string;
  beritaAcaraNama: string;
  beritaAcaraNomor: string;
  beritaAcaraTanggal: string;
};

const statusMeta = [
  ["total", "Total Poin", BarChart3, STAT_THEME.poin],
  ["selesai", "Sudah Dilaksanakan", CheckCircle2, STAT_THEME.selesai],
  ["proses", "Dalam Proses", Clock3, STAT_THEME.proses],
  ["belum", "Belum Dilaksanakan", XCircle, STAT_THEME.belum],
  ["evidence", "Evidence Terunggah", FileCheck2, STAT_THEME.evidence],
  ["perhatian", "Perlu Perhatian", Clock3, STAT_THEME.perhatian],
] as const;

function flattenPoin(items: BeritaAcaraData[]): PoinRow[] {
  return items.flatMap((item) =>
    item.poinRencana.map((point) => ({
      ...point,
      beritaAcaraId: item.id,
      beritaAcaraNama: item.nama,
      beritaAcaraNomor: item.nomor,
      beritaAcaraTanggal: item.tanggal,
    })),
  );
}

export function PoinDashboard({ items, mode }: { items: BeritaAcaraData[]; mode: "admin" | "internal" }) {
  const allPoin = useMemo(() => flattenPoin(items), [items]);
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("");
  const [pj, setPj] = useState("");
  const [sort, setSort] = useState("target-nearest");
  const [page, setPage] = useState(1);

  const years = useMemo(
    () => [...new Set(allPoin.map((x) => new Date(x.targetPelaksanaan).getFullYear()))].sort((a, b) => b - a),
    [allPoin],
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return allPoin
      .filter((point) => {
        const target = new Date(point.targetPelaksanaan);
        const haystack = [
          point.detailPoin,
          point.indikatorOutput,
          point.catatan || "",
          point.beritaAcaraNama,
          point.beritaAcaraNomor,
          PJ_LABEL[point.penanggungJawab],
        ]
          .join(" ")
          .toLowerCase();
        return (
          (!q || haystack.includes(q)) &&
          (!month || target.getMonth() + 1 === Number(month)) &&
          (!year || target.getFullYear() === Number(year)) &&
          (!status || point.status === (status as StatusPoin)) &&
          (!pj || point.penanggungJawab === (pj as PenanggungJawab))
        );
      })
      .sort((a, b) => {
        if (sort === "target-farthest") return b.targetPelaksanaan.localeCompare(a.targetPelaksanaan);
        if (sort === "status") return STATUS_LABEL[a.status].localeCompare(STATUS_LABEL[b.status]);
        if (sort === "evidence") return (b.evidence?.length || 0) - (a.evidence?.length || 0);
        return a.targetPelaksanaan.localeCompare(b.targetPelaksanaan);
      });
  }, [allPoin, query, month, year, status, pj, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / 8));
  const paged = filtered.slice((page - 1) * 8, page * 8);
  const stats = {
    total: filtered.length,
    selesai: filtered.filter((x) => x.status === "SUDAH_DILAKSANAKAN").length,
    proses: filtered.filter((x) => x.status === "DALAM_PROSES").length,
    belum: filtered.filter((x) => x.status === "BELUM_DILAKSANAKAN").length,
    dibatalkan: filtered.filter((x) => x.status === "DIBATALKAN").length,
    evidence: filtered.reduce((sum, x) => sum + (x.evidence?.length || 0), 0),
    perhatian: filtered.filter((x) => Boolean(deadlineState(x))).length,
  };
  const progress = averageProgress(filtered);

  function reset() {
    setQuery("");
    setMonth("");
    setYear("");
    setStatus("");
    setPj("");
    setSort("target-nearest");
    setPage(1);
  }

  return (
    <div>
      <div className="grid-stats mb-5">
        {statusMeta.map(([key, label, Icon, theme]) => (
          <article
            className="card stat"
            key={key}
            style={
              {
                "--stat-color": theme.color,
                "--stat-grad-from": theme.from,
                "--stat-grad-to": theme.to,
                "--stat-rgb": theme.rgb,
              } as React.CSSProperties
            }
          >
            <div className="flex items-start justify-between gap-2.5">
              <span className="stat-label">{label}</span>
              <div
                className="stat-icon-wrap"
                style={{
                  background: `linear-gradient(135deg, ${theme.from}15, ${theme.to}26)`,
                  color: theme.color,
                  borderColor: `${theme.from}33`,
                }}
              >
                <Icon size={17} />
              </div>
            </div>
            <div className="stat-value">{stats[key]}</div>
          </article>
        ))}
      </div>

      <section className="card mb-5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="eyebrow">Progress poin rencana</span>
            <h2 className="mt-1 text-lg font-bold text-gray-900">{progress}% rata-rata penyelesaian</h2>
            <p className="mt-0.5 text-xs text-gray-500">Dihitung dari seluruh poin aktif yang tampil setelah filter diterapkan.</p>
          </div>
          <div className="min-w-48 flex-1 sm:max-w-xs">
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-gray-700">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="progress">
              <span style={{ width: progress + "%" }} />
            </div>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-900">Daftar Poin Rencana</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Cari poin berdasarkan isi rencana, berita acara, penanggung jawab, status, target, dan evidence.
          </p>
        </div>

        <div className="filter-grid poin-filter-grid mb-4">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari poin, BA, indikator, catatan..."
            />
          </label>
          <select
            className="input"
            value={month}
            onChange={(e) => {
              setMonth(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua bulan target</option>
            {BULAN.map((x, i) => (
              <option value={i + 1} key={x}>
                {x}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua tahun</option>
            {years.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select
            className="input"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua status</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            className="input"
            value={pj}
            onChange={(e) => {
              setPj(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Semua penanggung jawab</option>
            {Object.entries(PJ_LABEL).map(([k, v]) => (
              <option value={k} key={k}>
                {v.replace("Subbagian ", "")}
              </option>
            ))}
          </select>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="target-nearest">Target terdekat</option>
            <option value="target-farthest">Target terjauh</option>
            <option value="status">Urut status</option>
            <option value="evidence">Evidence terbanyak</option>
          </select>
          <button type="button" className="btn btn-secondary" onClick={reset}>
            Reset
          </button>
        </div>

        {paged.length ? (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Poin Rencana</th>
                    <th>Berita Acara</th>
                    <th>Target</th>
                    <th>Penanggung Jawab</th>
                    <th>Status</th>
                    <th>Evidence</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((point) => {
                    const detailHref = "/" + mode + "/berita-acara/" + point.beritaAcaraId;
                    const hasDeadlineAlert = Boolean(deadlineState(point));
                    return (
                      <tr key={point.id}>
                        <td className="min-w-60">
                          <strong className="block font-semibold leading-snug text-gray-900">{point.detailPoin}</strong>
                          <span className="mt-1 block text-xs leading-relaxed text-gray-500">{point.indikatorOutput}</span>
                        </td>
                        <td className="min-w-44">
                          <Link className="block font-semibold leading-snug text-red-900 hover:underline" href={detailHref}>
                            {point.beritaAcaraNama}
                          </Link>
                          <span className="mt-1 block text-xs text-gray-500">{point.beritaAcaraNomor}</span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="block font-medium text-gray-800">{formatDate(point.targetPelaksanaan)}</span>
                          {hasDeadlineAlert && (
                            <div className="mt-1.5">
                              <DeadlineBadge point={point} />
                            </div>
                          )}
                        </td>
                        <td className="min-w-40 text-xs font-medium leading-snug text-gray-700">{PJ_LABEL[point.penanggungJawab]}</td>
                        <td className="whitespace-nowrap">
                          <StatusBadge status={point.status} />
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-700">
                            {point.evidence?.length || 0} link
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-right">
                          {mode === "admin" ? (
                            <Link className="btn btn-primary px-3 py-1.5 text-xs" href={"/admin/poin/" + point.id + "/edit"}>
                              Edit
                            </Link>
                          ) : (
                            <Link className="inline-flex items-center gap-1 text-xs font-semibold text-red-900 hover:underline" href={detailHref}>
                              Lihat BA <ExternalLink size={13} />
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mobile-cards">
              {paged.map((point) => {
                const detailHref = "/" + mode + "/berita-acara/" + point.beritaAcaraId;
                return (
                  <article className="card p-4" key={point.id}>
                    <span className="eyebrow">{point.beritaAcaraNomor}</span>
                    <h3 className="mt-1.5 text-sm font-bold leading-snug text-gray-900">{point.detailPoin}</h3>
                    <div className="my-2.5 flex flex-wrap gap-1.5">
                      <StatusBadge status={point.status} />
                      <DeadlineBadge point={point} />
                    </div>
                    <div className="mb-3.5 grid gap-1.5 text-xs text-gray-600">
                      <span className="flex items-center gap-2">
                        <Clock3 size={14} className="shrink-0 text-gray-400" /> Target {formatDate(point.targetPelaksanaan)}
                      </span>
                      <span className="flex items-center gap-2">
                        <UserRound size={14} className="shrink-0 text-gray-400" /> {PJ_LABEL[point.penanggungJawab]}
                      </span>
                      <span className="flex items-center gap-2">
                        <FileCheck2 size={14} className="shrink-0 text-gray-400" /> {point.evidence?.length || 0} evidence
                      </span>
                    </div>
                    <Link className="btn btn-primary w-full text-xs" href={mode === "admin" ? "/admin/poin/" + point.id + "/edit" : detailHref}>
                      {mode === "admin" ? "Edit poin" : "Lihat berita acara"}
                    </Link>
                  </article>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="muted">{filtered.length} poin ditemukan</span>
              <div className="flex items-center gap-2">
                <button disabled={page === 1} className="btn btn-secondary px-3 py-1.5 text-xs disabled:opacity-40" onClick={() => setPage((p) => p - 1)}>
                  Sebelumnya
                </button>
                <span className="px-2 font-medium text-gray-600">
                  {page}/{pages}
                </span>
                <button disabled={page === pages} className="btn btn-secondary px-3 py-1.5 text-xs disabled:opacity-40" onClick={() => setPage((p) => p + 1)}>
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="empty">Tidak ada poin rencana yang sesuai dengan filter.</div>
        )}
      </section>
    </div>
  );
}
