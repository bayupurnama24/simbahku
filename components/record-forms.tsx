"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { BULAN, PJ_LABEL, STATUS_LABEL } from "@/lib/constants";
import type { BeritaAcaraData, PoinData } from "@/types";

type BAProps = { initial?: BeritaAcaraData };

type EvidenceDraft = {
  key: string;
  id?: string;
  judul: string;
  evidenceUrl: string;
  keterangan: string;
};

export function BeritaForm({ initial }: BAProps) {
  const router = useRouter();
  const [tanggal, setTanggal] = useState(initial?.tanggal.slice(0, 10) || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const url = initial ? "/api/berita-acara/" + initial.id : "/api/berita-acara";
    const r = await fetch(url, {
      method: initial ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const b = await r.json();
    if (!r.ok) {
      setMessage(b.message || "Data gagal disimpan");
      setBusy(false);
      return;
    }
    router.push("/admin/berita-acara/" + b.id);
    router.refresh();
  }

  return (
    <form className="card form-card" onSubmit={submit}>
      {message && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{message}</div>}
      <div className="form-grid">
        <Field label="Nomor Berita Acara">
          <input className="input" name="nomor" defaultValue={initial?.nomor} required />
        </Field>
        <Field label="Tanggal Berita Acara">
          <input className="input" type="date" name="tanggal" value={tanggal} onChange={(e) => setTanggal(e.target.value)} required />
        </Field>
        <Field label="Bulan">
          <input className="input" name="bulan" readOnly value={tanggal ? BULAN[Number(tanggal.slice(5, 7)) - 1] || "" : ""} />
        </Field>
        <Field label="Tahun">
          <input className="input" name="tahun" readOnly value={tanggal ? tanggal.slice(0, 4) : ""} />
        </Field>
        <Field label="Nama Berita Acara" span>
          <input className="input" name="nama" defaultValue={initial?.nama} required />
        </Field>
        <Field label="Link URL Dokumen" span>
          <input className="input" type="url" name="dokumenUrl" defaultValue={initial?.dokumenUrl} required placeholder="https://..." />
        </Field>
        <Field label="Deskripsi / ringkasan" span>
          <textarea className="input min-h-28" name="deskripsi" defaultValue={initial?.deskripsi || ""} />
        </Field>
      </div>
      <div className="mt-6 flex gap-3">
        <button disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan berita acara"}</button>
        <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Batal</button>
      </div>
    </form>
  );
}

export function PoinForm({ beritaAcaraId, initial }: { beritaAcaraId: string; initial?: PoinData }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const nextKeyRef = useRef(1);

  const [evidences, setEvidences] = useState<EvidenceDraft[]>(() => {
    if (!initial) return [];
    if (initial.evidence && initial.evidence.length > 0) {
      return initial.evidence.map((ev) => ({
        key: ev.id,
        id: ev.id,
        judul: ev.judul,
        evidenceUrl: ev.evidenceUrl,
        keterangan: ev.keterangan || "",
      }));
    }
    return [{ key: "draft-0", judul: "", evidenceUrl: "", keterangan: "" }];
  });

  function addEvidenceRow() {
    const key = `draft-${nextKeyRef.current++}`;
    setEvidences((prev) => [...prev, { key, judul: "", evidenceUrl: "", keterangan: "" }]);
  }

  function updateEvidenceRow(key: string, field: "judul" | "evidenceUrl" | "keterangan", value: string) {
    setEvidences((prev) => prev.map((row) => (row.key === key ? { ...row, [field]: value } : row)));
  }

  function removeEvidenceRow(key: string) {
    setEvidences((prev) => prev.filter((row) => row.key !== key));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const formData = Object.fromEntries(new FormData(e.currentTarget));
    let payload: Record<string, unknown> = { ...formData };

    if (initial) {
      const cleanedEvidence: Array<{ id?: string; judul: string; evidenceUrl: string; keterangan: string }> = [];

      for (let i = 0; i < evidences.length; i++) {
        const row = evidences[i];
        const judul = row.judul.trim();
        const evidenceUrl = row.evidenceUrl.trim();
        const keterangan = row.keterangan.trim();
        const isEmpty = !judul && !evidenceUrl && !keterangan;

        if (isEmpty && !row.id) {
          continue;
        }
        if (isEmpty && row.id) {
          setMessage(`Evidence #${i + 1} masih kosong. Isi Judul & Link URL atau klik tombol Hapus pada baris tersebut.`);
          setBusy(false);
          return;
        }
        if (judul.length < 3) {
          setMessage(`Evidence #${i + 1}: Judul evidence minimal 3 karakter.`);
          setBusy(false);
          return;
        }
        if (!evidenceUrl) {
          setMessage(`Evidence #${i + 1}: Link URL evidence wajib diisi.`);
          setBusy(false);
          return;
        }
        try {
          const parsedUrl = new URL(evidenceUrl);
          if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
            throw new Error("Invalid protocol");
          }
        } catch {
          setMessage(`Evidence #${i + 1}: Link URL tidak valid (gunakan format https://...).`);
          setBusy(false);
          return;
        }

        cleanedEvidence.push({
          ...(row.id ? { id: row.id } : {}),
          judul,
          evidenceUrl,
          keterangan,
        });
      }

      payload = { ...formData, evidence: cleanedEvidence };
    }

    const url = initial ? "/api/poin/" + initial.id : "/api/berita-acara/" + beritaAcaraId + "/poin";
    const r = await fetch(url, {
      method: initial ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const b = await r.json();
    if (!r.ok) {
      setMessage(b.message || "Poin gagal disimpan");
      setBusy(false);
      return;
    }
    router.push("/admin/berita-acara/" + beritaAcaraId);
    router.refresh();
  }

  return (
    <form className="card form-card" onSubmit={submit}>
      {message && <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{message}</div>}

      <div className="form-grid">
        <Field label="Detail poin rencana" span>
          <textarea className="input min-h-28" name="detailPoin" defaultValue={initial?.detailPoin} required />
        </Field>
        <Field label="Target pelaksanaan">
          <input className="input" type="date" name="targetPelaksanaan" defaultValue={initial?.targetPelaksanaan.slice(0, 10)} required />
        </Field>
        <Field label="Status / progres">
          <select className="input" name="status" defaultValue={initial?.status || "BELUM_DILAKSANAKAN"}>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option value={k} key={k}>{v}</option>
            ))}
          </select>
        </Field>
        <Field label="Penanggung jawab" span>
          <select className="input" name="penanggungJawab" defaultValue={initial?.penanggungJawab || "SEKRETARIS"}>
            {Object.entries(PJ_LABEL).map(([k, v]) => (
              <option value={k} key={k}>{v}</option>
            ))}
          </select>
        </Field>
        <Field label="Indikator output" span>
          <textarea className="input" name="indikatorOutput" defaultValue={initial?.indikatorOutput} required />
        </Field>
        <Field label="Catatan internal" span>
          <textarea className="input min-h-24" name="catatan" defaultValue={initial?.catatan || ""} />
        </Field>
      </div>

      {initial && (
        <div className="mt-7 border-t border-gray-200 pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="eyebrow">Dokumentasi pendukung</span>
              <h2 className="mt-1 text-base font-bold text-gray-900">Evidence</h2>
              <p className="muted mt-0.5 mb-0 text-xs">
                Tambahkan satu atau beberapa baris evidence sekaligus. Seluruhnya akan tersimpan saat klik <strong>Simpan poin</strong>.
              </p>
            </div>
            <button type="button" className="btn btn-secondary border-red-200 text-xs text-red-900" onClick={addEvidenceRow}>
              <Plus size={15} />
              Tambah Evidence
            </button>
          </div>

          {evidences.length > 0 ? (
            <div className="grid gap-4">
              {evidences.map((row, index) => {
                const canPreviewUrl = /^https?:\/\/.+/i.test(row.evidenceUrl.trim());
                return (
                  <div key={row.key} className="rounded-2xl border border-red-100 bg-red-50/35 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex rounded-full bg-red-900 px-2.5 py-0.5 text-xs font-extrabold text-white">
                          Evidence #{index + 1}
                        </span>
                        <span className="text-xs font-semibold text-gray-500">
                          {row.id ? "Tersimpan" : "Baris baru"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {canPreviewUrl && (
                          <a
                            href={row.evidenceUrl.trim()}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-red-900 hover:underline"
                          >
                            Buka link <ExternalLink size={13} />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => removeEvidenceRow(row.key)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-900"
                        >
                          <Trash2 size={14} />
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="form-grid">
                      <Field label="Judul evidence">
                        <input
                          className="input"
                          value={row.judul}
                          onChange={(e) => updateEvidenceRow(row.key, "judul", e.target.value)}
                          placeholder="Contoh: Foto rapat / dokumen tindak lanjut"
                        />
                      </Field>
                      <Field label="Link URL">
                        <input
                          className="input"
                          type="url"
                          value={row.evidenceUrl}
                          onChange={(e) => updateEvidenceRow(row.key, "evidenceUrl", e.target.value)}
                          placeholder="https://..."
                        />
                      </Field>
                      <Field label="Keterangan" span>
                        <textarea
                          className="input min-h-20"
                          value={row.keterangan}
                          onChange={(e) => updateEvidenceRow(row.key, "keterangan", e.target.value)}
                          placeholder="Catatan tambahan evidence (opsional)"
                        />
                      </Field>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addEvidenceRow}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-red-200 bg-white py-3 text-sm font-extrabold text-red-900 transition hover:border-red-400 hover:bg-red-50/40"
              >
                <Plus size={16} />
                Tambah baris evidence lagi
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-gray-300 bg-gray-50/60 p-4 text-sm text-gray-600">
              <span>Belum ada baris evidence. Klik tombol untuk menambahkan link/dokumen pendukung.</span>
              <button type="button" className="btn btn-secondary text-sm" onClick={addEvidenceRow}>
                <Plus size={16} />
                Tambah Evidence
              </button>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <button disabled={busy} className="btn btn-primary">{busy ? "Menyimpan..." : "Simpan poin"}</button>
        <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Batal</button>
      </div>
    </form>
  );
}

function Field({ label, span, children }: { label: string; span?: boolean; children: React.ReactNode }) {
  return (
    <label className={span ? "span-2" : ""}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
