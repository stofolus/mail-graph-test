import { NextRequest, NextResponse } from "next/server";
import { getGraphClient } from "@/lib/graph-client";

const PAGE_SIZE = 25;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const userEmail = searchParams.get("userEmail");
    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail query parameter is required" },
        { status: 400 }
      );
    }

    const client = getGraphClient();

    const folderId = searchParams.get("folderId");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const sender = searchParams.get("sender");
    const receiver = searchParams.get("receiver");
    const hasAttachments = searchParams.get("hasAttachments");
    const page = parseInt(searchParams.get("page") || "0", 10);

    const filters: string[] = [];

    if (dateFrom) {
      filters.push(`receivedDateTime ge ${dateFrom}`);
    }
    if (dateTo) {
      filters.push(`receivedDateTime le ${dateTo}`);
    }
    if (sender) {
      filters.push(`from/emailAddress/address eq '${sender}'`);
    }
    if (receiver) {
      filters.push(
        `toRecipients/any(r: r/emailAddress/address eq '${receiver}')`
      );
    }
    if (hasAttachments === "true") {
      filters.push("hasAttachments eq true");
    }

    const basePath = folderId
      ? `/users/${userEmail}/mailFolders/${folderId}/messages`
      : `/users/${userEmail}/messages`;

    let query = client
      .api(basePath)
      .select(
        "id,subject,from,toRecipients,receivedDateTime,hasAttachments,bodyPreview,isRead,importance"
      )
      .orderby("receivedDateTime desc")
      .top(PAGE_SIZE)
      .skip(page * PAGE_SIZE);

    if (filters.length > 0) {
      query = query.filter(filters.join(" and "));
    }

    const result = await query.get();

    return NextResponse.json({
      emails: result.value,
      nextPage: !!result["@odata.nextLink"],
    });
  } catch (error) {
    console.error("Failed to fetch emails:", error);
    return NextResponse.json(
      { error: "Failed to fetch emails" },
      { status: 500 }
    );
  }
}
