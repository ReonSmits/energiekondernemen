import { NextResponse, type NextRequest } from "next/server";

// Snelle check: zonder sessiecookie direct naar de inlogpagina.
// De echte controle van de sessie gebeurt server-side in de layouts.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("eo_session")) {
    return NextResponse.redirect(new URL("/inloggen", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/portal/:path*", "/coach/:path*", "/mijn-profiel/:path*"] };
