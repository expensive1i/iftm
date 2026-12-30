import { defineConfig, type UserConfig } from "@hey-api/openapi-ts";
import { loadEnvConfig } from "@next/env";

/*
 * Writes the typed API functions into src/lib/api/generated from the
 * backend's own description of itself. Run `npm run api` whenever the
 * backend changes, and never edit the generated files by hand.
 *
 * The description is read here and its server list dropped, so the
 * backend's address never ends up in the generated code.
 */
export default defineConfig(async (): Promise<UserConfig> => {
  loadEnvConfig(process.cwd()); // Read .env.local, as the app does.
  const api = process.env.API_URL?.trim().replace(/\/+$/, "");
  if (!api)
    throw new Error("API_URL is not set. Copy .env.example to .env.local.");
  const answer = await fetch(`${api}/api/docs.json`);
  if (!answer.ok)
    throw new Error(`Couldn't read the API's description (${answer.status}).`);
  const description = await answer.json();
  delete description.servers;
  return {
    input: description,
    output: "src/lib/api/generated",
    plugins: [
      "@hey-api/typescript",
      "@hey-api/sdk",
      { name: "@hey-api/client-fetch", baseUrl: false },
    ],
  };
});
