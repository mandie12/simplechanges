"use client";

import { RefreshCcw } from "lucide-react";

export default function TableBanner() {
  return (
    <section className="bg-primary text-white flex px-5 py-3 justify-between min-h-[112px] items-center">
      <section className="flex flex-col">
        <h3 className="text-xl font-semibold pb-2">Network Event Logs</h3>
        <section className="flex"></section>
      </section>
      <section className="flex items-center space-x-4 flex-1 justify-end">
        <button className="border border-input rounded-md shadow-sm p-1 min-w-9 min-h-9 flex items-center justify-center">
          <RefreshCcw size={18} />
        </button>
      </section>
    </section>
  );
}
