/** Next.js copies these files into the server bundle. Locally that leaks; on Netlify settings come from the dashboard. */
import { existsSync } from "node:fs";

const leaked = [".env", ".env.local", ".env.production", ".env.production.local"].filter((file) => existsSync(file));
if (leaked.length) {
  console.error(`${leaked.join(", ")} would be packed into the deployed site. Move it to .env.development.local.`);
  process.exit(1);
}
