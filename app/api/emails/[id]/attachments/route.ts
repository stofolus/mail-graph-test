import { NextRequest, NextResponse } from "next/server";
import { getGraphClient } from "@/lib/graph-client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userEmail = request.nextUrl.searchParams.get("userEmail");
    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail query parameter is required" },
        { status: 400 }
      );
    }

    const { id } = await params;
    const client = getGraphClient();

    const result = await client
      .api(`/users/${userEmail}/messages/${id}/attachments`)
      .select("id,name,contentType,size,isInline")
      .get();

    return NextResponse.json({ attachments: result.value });
  } catch (error) {
    console.error("Failed to fetch attachments:", error);
    return NextResponse.json(
      { error: "Failed to fetch attachments" },
      { status: 500 }
    );
  }
}
