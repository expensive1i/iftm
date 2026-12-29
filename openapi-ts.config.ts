import { defineConfig } from "@hey-api/openapi-ts";

/*
 * Writes the typed API functions into src/lib/api/generated from the
 * backend's own description of itself. Run `npm run api` whenever the
 * backend changes, and never edit the generated files by hand.
 */
export default defineConfig({
  input: "https://apiv1.ifollowthemoney.org/api/docs.json",
  output: "src/lib/api/generated",
});
