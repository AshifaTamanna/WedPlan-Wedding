import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const backendUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function proxyAuth(request: NextRequest): Promise<NextResponse> {
  const incomingUrl = new URL(request.url);
  const targetUrl = new URL(
    `${incomingUrl.pathname}${incomingUrl.search}`,
    backendUrl,
  );

  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.set("origin", incomingUrl.origin);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const response = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });

  const resultHeaders = new Headers(response.headers);
  resultHeaders.delete("content-encoding");
  resultHeaders.delete("transfer-encoding");

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: resultHeaders,
  });
}

export const GET = proxyAuth;
export const POST = proxyAuth;
export const PUT = proxyAuth;
export const PATCH = proxyAuth;
export const DELETE = proxyAuth;
export const OPTIONS = proxyAuth;
