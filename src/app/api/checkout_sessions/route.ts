import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const backendUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export async function POST(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const headers = new Headers();
    const cookie = request.headers.get("cookie");
    if (cookie) headers.set("cookie", cookie);
    headers.set("origin", new URL(request.url).origin);

    const response = await fetch(
      `${backendUrl}/api/vendor/checkout-session`,
      {
        method: "POST",
        headers,
      },
    );
    const text = await response.text();
    let data: { error?: string; url?: string } | null = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          error: data?.error ?? "Stripe checkout could not be created.",
        },
        { status: response.status },
      );
    }

    if (!data?.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 },
      );
    }

    return NextResponse.redirect(data.url, 303);
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the checkout service." },
      { status: 502 },
    );
  }
}