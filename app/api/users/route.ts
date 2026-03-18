import { NextRequest, NextResponse } from "next/server";
import { getGraphClient } from "@/lib/graph-client";

export async function GET(request: NextRequest) {
  try {
    const client = getGraphClient();
    const search = request.nextUrl.searchParams.get("search") || "";

    if (search.length < 2) {
      return NextResponse.json({ users: [] });
    }

    const result = await client
      .api("/users")
      .filter(
        `startsWith(displayName,'${search}') or startsWith(mail,'${search}') or startsWith(userPrincipalName,'${search}')`
      )
      .select("id,displayName,mail,userPrincipalName")
      .top(10)
      .get();

    return NextResponse.json({ users: result.value });
  } catch (error) {
    console.error("Failed to search users:", error);
    return NextResponse.json(
      { error: "Failed to search users" },
      { status: 500 }
    );
  }
}
