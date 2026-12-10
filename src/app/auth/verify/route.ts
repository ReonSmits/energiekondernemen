import { NextResponse, type NextRequest } from "next/server";
import { appUrl, consumeLoginToken, setSessionCookie } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const result = token ? await consumeLoginToken(token) : null;
  if (!result) return NextResponse.redirect(new URL("/inloggen?verlopen=1", appUrl()));
  await setSessionCookie(result.sessionToken);
  const [user] = await db.select({ role: schema.users.role }).from(schema.users).where(eq(schema.users.id, result.userId));
  return NextResponse.redirect(new URL(user?.role === "ondernemer" ? "/portal" : "/coach", appUrl()));
}
