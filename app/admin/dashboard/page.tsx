import Link from "next/link";
import { BarChart3, CheckCircle2, Clock3, FileText, Plus, XCircle } from "lucide-react";
import { MonitoringCharts } from "@/components/monitoring-charts";
import { DeadlineBadge, StatusBadge } from "@/components/status-badge";
import { getBeritaAcaraList, isDemoMode } from "@/lib/data";
import { dashboardStats, formatDate } from "@/lib/utils";
import { STAT_THEME } from "@/lib/theme";

export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await getBeritaAcaraList(true);
  const s = dashboardStats(items);
  const pending = items
    .flatMap((x) => x.poinRencana.map((p) => ({ ...p, ba: x.nama })))
    .filter((x) => x.status !== "SUDAH_DILAKSANAKAN" && x.status !== "DIBATALKAN")
    .slice(0, 5);

  const statData = [
    ["Berita Acara", s.totalBerita, FileText, STAT_THEME.berita, "stat-berita"],
    ["Total Poin", s.totalPoin, BarChart3, STAT_THEME.poin, "stat-poin"],
    ["Progress", s.progress + "%", Clock3, STAT_THEME.progress, "stat-progress"],
    ["Selesai", s.selesai, CheckCircle2, STAT_THEME.selesai, "stat-selesai"],
    ["Dalam Proses", s.proses, Clock3, STAT_THEME.proses, "stat-proses"],
    ["Belum", s.belum, XCircle, STAT_THEME.belum, "stat-belum"],
  ] as const;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Pusat kendali</span>
          <h1 className="page-title">Dashboard Admin</h1>
          <p className="page-subtitle">Kelola seluruh tindak lanjut dan evidence dalam satu tempat.</p>
        </div>
        <Link href="/admin/berita-acara/create" className="btn btn-primary shrink-0">
          <Plus size={16} />
          Tambah Berita Acara
        </Link>
      </div>

      {isDemoMode() && (
        <div className="notice mb-4">Mode demo aktif. Sambungkan database untuk mengaktifkan operasi CRUD.</div>
      )}

      <div className="grid-stats mb-5">
        {statData.map(([label, value, Icon, theme, className]) => (
          <article
            className={`card stat ${className}`}
            key={label}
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
            <div className="stat-value">{value}</div>
          </article>
        ))}
      </div>

      <MonitoringCharts items={items} />

      <section className="card mt-5 p-5">
        <div className="mb-3.5 flex items-center gap-2">
          <Clock3 size={17} className="text-red-700" />
          <h2 className="text-base font-bold text-gray-900">Poin perlu perhatian</h2>
        </div>

        {pending.length ? (
          <div className="grid gap-2.5">
            {pending.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200/90 bg-gray-50/40 px-4 py-3 transition hover:border-gray-300"
              >
                <div className="min-w-0 flex-1">
                  <strong className="block text-sm font-semibold leading-snug text-gray-900">{p.detailPoin}</strong>
                  <span className="mt-1 block text-xs text-gray-500">
                    {p.ba} • Target {formatDate(p.targetPelaksanaan)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={p.status} />
                  <DeadlineBadge point={p} />
                  <Link href={`/admin/poin/${p.id}/edit`} className="btn btn-secondary px-2.5 py-1 text-xs">
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted text-xs">Seluruh poin aktif telah selesai dilaksanakan.</p>
        )}
      </section>
    </>
  );
}
