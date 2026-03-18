import { NextRequest, NextResponse } from "next/server";
import { getGraphClient } from "@/lib/graph-client";

export async function GET(request: NextRequest) {
  try {
    const userEmail = request.nextUrl.searchParams.get("userEmail");
    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail query parameter is required" },
        { status: 400 }
      );
    }

    const client = getGraphClient();

    const result = await client
      .api(`/users/${userEmail}/mailFolders`)
      .select("id,displayName,totalItemCount,unreadItemCount")
      .top(50)
      .get();

    return NextResponse.json({ folders: result.value });
  } catch (error) {
    console.error("Failed to fetch folders:", error);
    return NextResponse.json(
      { error: "Failed to fetch mail folders" },
      { status: 500 }
    );
  }
}
