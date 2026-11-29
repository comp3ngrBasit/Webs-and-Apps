import "dotenv/config";
import { connect } from "../src/db/connect";

async function main() {
  const c = connect();
  await c.migrate();
  await c.close();
  console.log(`Database is up to date (${c.kind === "pglite" ? "embedded PGlite" : "PostgreSQL"}).`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
