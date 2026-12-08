"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, CheckCircle2, Clock3, FileText, Search, XCircle } from "lucide-react";
import { BULAN, STATUS_LABEL } from "@/lib/constants";
import { averageProgress, dashboardStats, formatDate, overallStatus } from "@/lib/utils";
import type { BeritaAcaraData, StatusPoin } from "@/types";
import { MonitoringCharts } from "@/components/monitoring-charts";
import { StatusBadge } from "@/components/status-badge";
import { STAT_THEME } from "@/lib/theme";

const statMeta = [
  ["totalBerita", "Berita Acara Terupload", FileText, STAT_THEME.berita, "stat-berita"],
  ["totalPoin", "Total Poin", BarChart3, STAT_THEME.poin, "stat-poin"],
  ["progress", "Progress Rata-rata", Clock3, STAT_THEME.progress, "stat-progress"],
  ["selesai", "Sudah Dilaksanakan", CheckCircle2, STAT_THEME.selesai, "stat-selesai"],
  ["proses", "Dalam Proses", Clock3, STAT_THEME.proses, "stat-proses"],
  ["belum", "Belum Dilaksanakan", XCircle, STAT_THEME.belum, "stat-belum"],
] as const;

export function PublicDashboard({
  items,
  basePath = "/berita-acara",
  compact = false,
}: {
  items: BeritaAcaraData[];
  basePath?: string;
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const years = [...new Set(items.map((x) => x.tahun))].sort((a, b) => b - a);

  const filtered = useMemo(
    () =>
      items
        .filter(
          (x) =>
            (!query || (x.nama + " " + x.nomor).toLowerCase().includes(query.toLowerCase())) &&
            (!month || x.bulan === Number(month)) &&
            (!year || x.tahun === Number(year)) &&
            (!status || x.poinRencana.some((p) => p.status === (status as StatusPoin))),
        )
        .sort((a, b) =>
          sort === "oldest"
            ? a.tanggal.localeCompare(b.tanggal)
            : sort === "progress"
              ? averageProgress(b.poinRencana) - averageProgress(a.poinRencana)
              : b.tanggal.localeCompare(a.tanggal),
        ),
    [items, query, month, year, status, sort],
  );

  const stats = dashboardStats(filtered);
  const paged = filtered.slice((page - 1) * 6, page * 6);
  const pages = Math.max(1, Math.ceil(filtered.length / 6));
  const reset = () => {
    setQuery("");
    setMonth("");
    setYear("");
    setStatus("");
    setSort("newest");
    setPage(1);
  };

  const isPrivate = basePath.startsWith("/internal") || basePath.startsWith("/admin");
  const statusOptions = Object.entries(STATUS_LABEL).filter(([k]) => isPrivate || k !== "DIBATALKAN");

  return (
    <div>
      {!compact && (
        <>
          <div className="grid-stats">
            {statMeta.map(([key, label, Icon, theme, className]) => (
              <article
                className={`card stat ${className}`}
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
                <div className="stat-value">
                  {stats[key]}
                  {key === "progress" ? "%" : ""}
                </div>
              </article>
            ))}
          </div>
          <div className="mt-5">
            <MonitoringCharts items={filtered} />
          </div>
        </>
      )}

      <section className="card mt-5 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-900">Daftar Berita Acara</h2>
          <p className="mt-0.5 text-xs text-gray-500">Telusuri hasil pleno dan perkembangan setiap tindak lanjut.</p>
        </div>

        <div className="filter-grid berita-filter-grid mb-4">
          <label className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama atau nomor BA..."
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
            <option value="">Semua bulan</option>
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
            {statusOptions.map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="progress">Progress tertinggi</option>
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
                    <th>Berita Acara</th>
                    <th>Tanggal</th>
                    <th>Poin</th>
                    <th>Progress</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((x) => {
                    const p = averageProgress(x.poinRencana);
                    return (
                      <tr key={x.id}>
                        <td>
                          <strong className="block font-semibold leading-snug text-gray-900">{x.nama}</strong>
                          <span className="mt-1 block text-xs text-gray-500">{x.nomor}</span>
                        </td>
                        <td className="whitespace-nowrap text-gray-700">{formatDate(x.tanggal)}</td>
                        <td className="whitespace-nowrap font-medium text-gray-700">{x.poinRencana.length} poin</td>
                        <td>
                          <div className="mb-1.5 text-xs font-bold text-gray-800">{p}%</div>
                          <div className="progress w-24">
                            <span style={{ width: p + "%" }} />
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={overallStatus(x.poinRencana)} />
                        </td>
                        <td className="text-right">
                          <Link className="whitespace-nowrap text-xs font-semibold text-red-900 hover:underline" href={basePath + "/" + x.id}>
                            Lihat detail →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mobile-cards">
              {paged.map((x) => (
                <article className="card p-4" key={x.id}>
                  <span className="muted block text-xs">{x.nomor}</span>
                  <h3 className="mt-1.5 mb-3 text-sm font-bold leading-snug text-gray-900">{x.nama}</h3>
                  <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                    <span>{formatDate(x.tanggal)}</span>
                    <StatusBadge status={overallStatus(x.poinRencana)} />
                  </div>
                  <Link className="btn btn-secondary w-full text-xs" href={basePath + "/" + x.id}>
                    Lihat detail
                  </Link>
                </article>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="muted">{filtered.length} data ditemukan</span>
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
          <div className="empty">Tidak ada berita acara yang sesuai dengan filter.</div>
        )}
      </section>
    </div>
  );
}
