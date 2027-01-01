import {
  forwardAuthorizedRoute,
  methodNotAllowed,
  routeNotFound,
  type OptionalSlugRouteContext,
} from "@/lib/server/authorized-route";
import { NextRequest } from "next/server";

/* The website only sells credits: chatting with Spark is in the phone app. */
const ALLOWED: Record<string, "GET" | "POST"> = {
  status: "GET",
  packs: "GET",
  "packs/checkout": "POST",
  "packs/verify": "POST",
};

async function handle(
  request: NextRequest,
  context: OptionalSlugRouteContext,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
) {
  const { slug } = await context.params;
  const path = slug?.join("/") ?? "";
  if (!Object.hasOwn(ALLOWED, path)) return routeNotFound();
  if (ALLOWED[path] !== method) return methodNotAllowed();
  return forwardAuthorizedRoute(request, context, "spark", method);
}

export async function GET(request: NextRequest, context: OptionalSlugRouteContext) {
  return handle(request, context, "GET");
}

export async function POST(request: NextRequest, context: OptionalSlugRouteContext) {
  return handle(request, context, "POST");
}

export async function PUT(request: NextRequest, context: OptionalSlugRouteContext) {
  return handle(request, context, "PUT");
}

export async function PATCH(request: NextRequest, context: OptionalSlugRouteContext) {
  return handle(request, context, "PATCH");
}

export async function DELETE(request: NextRequest, context: OptionalSlugRouteContext) {
  return handle(request, context, "DELETE");
}
