"use server";

import { updateTag } from "next/cache";

/** After someone adds a campaign, show it right away instead of in a minute. */
export async function refreshCampaigns() {
  updateTag("campaigns");
}
