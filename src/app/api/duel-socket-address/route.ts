import { NextResponse } from "next/server";
import { getBackendApiBaseUrl } from "@/lib/env/server";

/*
 * The backend's socket address (wss://host) for the Duel live socket.
 *
 * This used to be /api/auth/ws-token and also handed the login token to the
 * browser, which put it in the socket address. The browser now asks for a
 * one-time ticket instead (POST /api/duel/sessions/:id/socket-ticket), so
 * this route gives the address only. It holds nothing secret.
 */
function getBackendWebSocketBaseUrl() {
  const backendUrl = new URL(getBackendApiBaseUrl());
  backendUrl.protocol = backendUrl.protocol === "https:" ? "wss:" : "ws:";
  backendUrl.pathname = backendUrl.pathname.replace(/\/api\/?$/, "") || "/";
  backendUrl.search = "";
  backendUrl.hash = "";

  return backendUrl.toString().replace(/\/$/, "");
}

export async function GET() {
  return NextResponse.json({
    success: true,
    backendWsUrl: getBackendWebSocketBaseUrl(),
  });
}
