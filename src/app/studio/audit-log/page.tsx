import { getAuthenticatedActor } from "@/lib/auth/session";
import { listAuditLogs } from "@/lib/db/repository";

export default async function StudioAuditLogPage() {
  const actor = await getAuthenticatedActor();
  const logs = await listAuditLogs(actor?.organisationId);

  return (
    <div className="space-y-6">
      <h1
        className="text-4xl font-medium text-[#682536]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Security &amp; Admin Audit Log
      </h1>
      <div className="overflow-x-auto rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2]">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Audit Log Events</caption>
          <thead className="border-b border-[#E7D9C9] bg-[#F8F0E7] text-xs uppercase tracking-wider text-[#6E625B]">
            <tr>
              <th scope="col" className="px-4 py-3">Action</th>
              <th scope="col" className="px-4 py-3">Entity</th>
              <th scope="col" className="px-4 py-3">Actor</th>
              <th scope="col" className="px-4 py-3">Details</th>
              <th scope="col" className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7D9C9]">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 font-medium text-[#682536]">{log.action}</td>
                <td className="px-4 py-3 text-xs text-[#342522]">{log.entityType}</td>
                <td className="px-4 py-3 text-xs text-[#6E625B]">
                  {log.actorName || log.actorUserId || "System"}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#6E625B]">
                  {JSON.stringify(log.metadata)}
                </td>
                <td className="tabular-nums px-4 py-3 text-xs text-[#6E625B]">
                  {new Date(log.createdAt).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
