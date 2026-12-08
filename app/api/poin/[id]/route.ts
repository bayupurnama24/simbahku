import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { poinSchema } from "@/lib/validations";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["ADMIN"]);
  if (!user) return NextResponse.json({ message: "Tidak berwenang" }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ message: "Mode demo bersifat hanya-baca." }, { status: 503 });

  const parsed = poinSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message }, { status: 400 });

  const { id } = await params;
  const old = await prisma.poinRencana.findUnique({ where: { id } });
  if (!old) return NextResponse.json({ message: "Poin tidak ditemukan" }, { status: 404 });

  const { evidence, ...poinData } = parsed.data;

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.poinRencana.update({
      where: { id },
      data: {
        ...poinData,
        targetPelaksanaan: new Date(poinData.targetPelaksanaan),
      },
    });

    if (old.status !== poinData.status) {
      await tx.riwayatUpdate.create({
        data: {
          poinRencanaId: id,
          field: "status",
          nilaiLama: old.status,
          nilaiBaru: poinData.status,
          diubahOleh: user.id,
        },
      });
    }

    if (evidence !== undefined) {
      const existingRows = await tx.evidence.findMany({
        where: { poinRencanaId: id },
        select: { id: true },
      });
      const existingIds = new Set(existingRows.map((e) => e.id));
      const keptIds = evidence
        .map((e) => e.id)
        .filter((eid): eid is string => Boolean(eid && existingIds.has(eid)));

      await tx.evidence.deleteMany({
        where: {
          poinRencanaId: id,
          id: { notIn: keptIds },
        },
      });

      for (const item of evidence) {
        if (item.id && existingIds.has(item.id)) {
          await tx.evidence.update({
            where: { id: item.id },
            data: {
              judul: item.judul,
              evidenceUrl: item.evidenceUrl,
              keterangan: item.keterangan || null,
            },
          });
        } else {
          await tx.evidence.create({
            data: {
              poinRencanaId: id,
              judul: item.judul,
              evidenceUrl: item.evidenceUrl,
              keterangan: item.keterangan || null,
            },
          });
        }
      }
    }

    return updated;
  });

  return NextResponse.json({ id: row.id });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["ADMIN"]);
  if (!user) return NextResponse.json({ message: "Tidak berwenang" }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ message: "Mode demo bersifat hanya-baca." }, { status: 503 });
  const { id } = await params;
  await prisma.poinRencana.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
