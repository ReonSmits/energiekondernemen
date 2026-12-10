import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { audit, canAccessClient, getCurrentUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { renderPdf } from "@/lib/pdf";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Download de profielpagina als vormgegeven PDF. */
export async function GET(request: NextRequest) {
  const viewer = await getCurrentUser();
  if (!viewer) return new NextResponse("Niet ingelogd", { status: 401 });
  if (!viewer.consentAt) return NextResponse.redirect(new URL("/akkoord", request.url));
  const sp = request.nextUrl.searchParams;
  const ondernemer = sp.get("ondernemer");
  const subjectId = ondernemer && /^[0-9a-f-]{36}$/.test(ondernemer) ? ondernemer : viewer.id;
  if (!(await canAccessClient(viewer, subjectId))) return new NextResponse("Geen toegang", { status: 403 });
  const [subject] = await db.select({ name: schema.users.name }).from(schema.users).where(eq(schema.users.id, subjectId));
  if (!subject) return new NextResponse("Niet gevonden", { status: 404 });

  const query = new URLSearchParams();
  if (subjectId !== viewer.id) query.set("ondernemer", subjectId);
  if (sp.get("welzijn") === "1") query.set("welzijn", "1");
  if (sp.get("prive") === "1") query.set("prive", "1");

  try {
    const pdf = await renderPdf(`/mijn-profiel/afdruk?${query}`, request.cookies.get("eo_session")?.value ?? "");
    await audit(viewer.id, subjectId, "profiel-pdf-gemaakt");
    const filename = `Persoonlijk profiel ${subject.name}`.replace(/[^\p{L}\p{N} -]/gu, "").trim() + ".pdf";
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="profiel.pdf"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[pdf] maken mislukt", err);
    return new NextResponse("De PDF kon niet worden gemaakt. Probeer het later opnieuw.", { status: 500 });
  }
}
