import { del, list, put } from "@vercel/blob";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";

const imagePrefix = "pokeluk/backgrounds/";
const maxImageSize = 5 * 1024 * 1024;

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return Boolean(session?.user?.isAdmin);
}

function safeFileName(name: string) {
  const extension = name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const baseName = name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

  return `${baseName || "imagem"}-${Date.now()}.${extension}`;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const blobs = await list({ prefix: imagePrefix });

    return NextResponse.json({
      images: blobs.blobs.map((blob) => ({
        url: blob.url,
        pathname: blob.pathname,
        size: blob.size,
        uploadedAt: blob.uploadedAt,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Blob storage is not configured.";
    return NextResponse.json({ error: message, images: [] }, { status: 400 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhuma imagem enviada." }, { status: 400 });
  }

  // SVG fica de fora de proposito: ele pode carregar script e o blob e publico.
  const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/avif"];
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: "Envie uma imagem PNG, JPG, WebP, GIF ou AVIF." },
      { status: 400 },
    );
  }

  if (file.size > maxImageSize) {
    return NextResponse.json({ error: "A imagem precisa ter ate 5 MB." }, { status: 400 });
  }

  try {
    const blob = await put(`${imagePrefix}${safeFileName(file.name)}`, file, {
      access: "public",
      addRandomSuffix: false,
    });

    return NextResponse.json({
      image: {
        url: blob.url,
        pathname: blob.pathname,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Blob storage is not configured.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { url } = (await request.json()) as { url?: string };

  if (!url) {
    return NextResponse.json({ error: "Imagem invalida." }, { status: 400 });
  }

  // So apaga imagens enviadas por este painel (prefixo conhecido), nunca uma URL qualquer.
  let pathname = "";
  try {
    pathname = new URL(url).pathname.replace(/^\//, "");
  } catch {
    return NextResponse.json({ error: "Imagem invalida." }, { status: 400 });
  }
  if (!pathname.startsWith(imagePrefix)) {
    return NextResponse.json({ error: "Imagem invalida." }, { status: 400 });
  }

  try {
    await del(url);

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nao foi possivel apagar a imagem.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
