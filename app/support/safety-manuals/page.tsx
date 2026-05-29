import React from "react";

export default function Page() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-4xl font-black mb-4">Safety Manuals</h1>
        <p className="mb-4">Downloadable safety manuals and checklists for operators and maintenance staff.</p>
        <ul className="list-disc pl-6">
          <li><a href="#" className="text-orange-600">Operator Safety Checklist (PDF)</a></li>
          <li><a href="#" className="text-orange-600">Pre-Start Checklist (PDF)</a></li>
        </ul>
      </div>
    </div>
  );
}
