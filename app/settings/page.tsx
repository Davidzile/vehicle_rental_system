import React from "react";
import { fetchSiteConfigAction } from "@/app/actions/site";

export default async function Page() {
  const site = await fetchSiteConfigAction();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl font-black mb-4">Settings</h1>
        <p className="mb-6">Basic account and site preferences for {site.name}.</p>

        <div className="p-6 bg-white rounded shadow">
          <h2 className="font-bold">Company</h2>
          <p className="mt-2">Name: {site.name}</p>
          <p className="mt-2">Address: {site.address}</p>
        </div>
      </div>
    </div>
  );
}
