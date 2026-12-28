import QRCode from "qrcode";
import { NextRequest, NextResponse } from "next/server";
import { getWeddingById } from "@/lib/db/repository";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    `${req.nextUrl.protocol}//${req.nextUrl.host}`;
  const invitationUrl = `${baseUrl}/w/${wedding.slug}`;

  const svg = await QRCode.toString(invitationUrl, {
    type: "svg",
    margin: 2,
    color: {
      dark: "#682536",
      light: "#FFF9F2",
    },
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store",
    },
  });
}
