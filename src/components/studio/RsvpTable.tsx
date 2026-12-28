"use client";

import { useState } from "react";
import { Download, Search } from "lucide-react";
import type { RsvpRecord, WeddingEvent } from "@/types/wedding";

export function RsvpTable({
  weddingId,
  rsvps,
  events,
}: {
  weddingId: string;
  rsvps: RsvpRecord[];
  events: WeddingEvent[];
}) {
  const [query, setQuery] = useState("");
  const [eventFilter, setEventFilter] = useState("all");

  const eventMap = new Map(events.map((e) => [e.id, e.title]));

  const filtered = rsvps.filter((r) => {
    if (query.trim() && !r.guestName.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    if (eventFilter !== "all" && !r.attendingEventIds.includes(eventFilter)) {
      return false;
    }
    return true;
  });

  const yesCount = rsvps.filter((r) => r.attendanceStatus === "yes").length;
  const totalHeadcount = rsvps
    .filter((r) => r.attendanceStatus === "yes")
    .reduce((acc, r) => acc + r.guestCount, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-4">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Responses</p>
          <p className="tabular-nums mt-1 text-3xl font-medium text-[#682536]">
            {rsvps.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-4">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Attending Parties</p>
          <p className="tabular-nums mt-1 text-3xl font-medium text-[#5E7354]">
            {yesCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-4">
          <p className="text-xs uppercase tracking-wider text-[#81746C]">Confirmed Guests</p>
          <p className="tabular-nums mt-1 text-3xl font-medium text-[#682536]">
            {totalHeadcount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative flex items-center">
            <span className="sr-only">Search guest name</span>
            <Search className="absolute left-3 h-4 w-4 text-[#81746C]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guest name..."
              className="min-h-[42px] rounded-xl border border-[#D8C49B] bg-white pr-3 pl-9 text-sm"
            />
          </label>

          <select
            aria-label="Filter by celebration"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="min-h-[42px] rounded-xl border border-[#D8C49B] bg-white px-3 text-sm"
          >
            <option value="all">All Celebrations</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>
        </div>

        <a
          href={`/api/studio/weddings/${weddingId}/rsvps/export`}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#682536] px-5 text-xs font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2]">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Guest RSVPs</caption>
          <thead className="border-b border-[#E7D9C9] bg-[#F8F0E7] text-xs uppercase tracking-wider text-[#6E625B]">
            <tr>
              <th scope="col" className="px-4 py-3">Guest</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Count</th>
              <th scope="col" className="px-4 py-3">Contact</th>
              <th scope="col" className="px-4 py-3">Celebrations</th>
              <th scope="col" className="px-4 py-3">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7D9C9]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-[#6E625B]">
                  No RSVPs match your filter.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium text-[#342522]">{r.guestName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        r.attendanceStatus === "yes"
                          ? "bg-[#ECF0E8] text-[#3E5236]"
                          : r.attendanceStatus === "maybe"
                            ? "bg-[#FBF1D4] text-[#6E5110]"
                            : "bg-[#F7EAE7] text-[#682536]"
                      }`}
                    >
                      {r.attendanceStatus}
                    </span>
                  </td>
                  <td className="tabular-nums px-4 py-3">{r.guestCount}</td>
                  <td className="px-4 py-3 text-xs text-[#6E625B]">
                    <div>{r.phoneNormalised || "—"}</div>
                    <div>{r.emailNormalised || ""}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6E625B]">
                    {r.attendingEventIds.length > 0
                      ? r.attendingEventIds.map((id) => eventMap.get(id) || id).join(", ")
                      : "—"}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-xs text-[#6E625B]">
                    {r.message || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
