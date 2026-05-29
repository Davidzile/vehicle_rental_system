import React from "react";
import { fetchSiteConfigAction } from "@/app/actions/site";
import Link from "next/link";

export default async function Page() {
  const site = await fetchSiteConfigAction();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl font-black mb-4">Support & Contact</h1>
        <p className="mb-6">We're available 24/7 to help with bookings, inspections and emergencies.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-white rounded shadow">
            <h2 className="font-bold">Contact</h2>
            <p className="mt-2">Address: {site.address}</p>
            <p className="mt-2">Phone: <a href={`tel:${site.phone}`} className="text-orange-600 font-bold">{site.phone}</a></p>
            <p className="mt-2"><Link href={site.safetyManualUrl} className="text-orange-600">Download Safety Manuals</Link></p>
          </div>

          <div className="p-6 bg-white rounded shadow">
            <h2 className="font-bold">Help Center</h2>
            <p className="mt-2">For product support, incident reporting, and account issues.</p>
            <ul className="mt-4 list-disc pl-5 text-sm">
              <li>Booking support</li>
              <li>Technical assistance</li>
              <li>Safety & compliance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
