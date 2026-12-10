// Draait één keer bij het starten van de server: database migreren en eerste beheerder aanmaken.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.RUN_MIGRATIONS === "false") return;
  const { bootstrapOrExit } = await import("./lib/db/bootstrap");
  await bootstrapOrExit();
}
