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
      .api(`/users/${userEmail}/messages/${id}`)
      .select(
        "id,subject,body,from,toRecipients,ccRecipients,receivedDateTime,hasAttachments,isRead,importance"
      )
      .get();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch email:", error);
    return NextResponse.json(
      { error: "Failed to fetch email" },
      { status: 500 }
    );
  }
}
