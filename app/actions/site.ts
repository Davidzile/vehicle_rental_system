"use server";
import siteConfig from "@/lib/siteConfig";

export async function fetchSiteConfigAction() {
  // Simple server action that returns site configuration.
  // In future this can read from a DB or CMS.
  return siteConfig;
}
