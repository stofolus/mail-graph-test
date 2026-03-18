import { NextRequest, NextResponse } from "next/server";
import { getGraphClient } from "@/lib/graph-client";
import { Readable } from "stream";

async function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; attachmentId: string }> }
) {
  try {
    const userEmail = request.nextUrl.searchParams.get("userEmail");
    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail query parameter is required" },
        { status: 400 }
      );
    }

    const { id, attachmentId } = await params;
    const client = getGraphClient();

    const attachment = await client
      .api(
        `/users/${userEmail}/messages/${id}/attachments/${attachmentId}`
      )
      .get();

    let buffer: Buffer;

    if (attachment.contentBytes) {
      buffer = Buffer.from(attachment.contentBytes, "base64");
    } else {
      const stream: Readable = await client
        .api(
          `/users/${userEmail}/messages/${id}/attachments/${attachmentId}/$value`
        )
        .getStream();
      buffer = await streamToBuffer(stream);
    }

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": attachment.contentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(attachment.name || "download")}"`,
        "Content-Length": buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Failed to download attachment:", error);
    return NextResponse.json(
      { error: "Failed to download attachment" },
      { status: 500 }
    );
  }
}
