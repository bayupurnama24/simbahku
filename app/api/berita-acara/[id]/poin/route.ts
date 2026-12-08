import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { poinSchema } from "@/lib/validations";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole(["ADMIN"]);
  if (!user) return NextResponse.json({ message: "Tidak berwenang" }, { status: 403 });
  if (!process.env.DATABASE_URL) return NextResponse.json({ message: "Mode demo bersifat hanya-baca." }, { status: 503 });

  const parsed = poinSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message }, { status: 400 });

  const { id } = await params;
  const { evidence, ...poinData } = parsed.data;

  const row = await prisma.poinRencana.create({
    data: {
      ...poinData,
      targetPelaksanaan: new Date(poinData.targetPelaksanaan),
      beritaAcaraId: id,
      ...(evidence?.length
        ? {
            evidence: {
              create: evidence.map((item) => ({
                judul: item.judul,
                evidenceUrl: item.evidenceUrl,
                keterangan: item.keterangan || null,
              })),
            },
          }
        : {}),
    },
  });

  return NextResponse.json({ id: row.id }, { status: 201 });
}
