export default function StudioTeamPage() {
  const roles = [
    {
      role: "Platform Owner",
      scope: "Full platform access across SHYN Bengaluru: organisations, staff roles, wedding deletion, hosting plans, and audit logs.",
    },
    {
      role: "Studio Admin",
      scope: "Create and publish wedding projects, manage venues, events, schedules, access codes, download policies, and RSVP CSV exports.",
    },
    {
      role: "Editor / Media Manager",
      scope: "Upload and organise media, edit captions and collection ordering, and move media to Review. Cannot view RSVPs, manage team, or delete weddings.",
    },
  ];

  return (
    <div className="space-y-6">
      <h1
        className="text-4xl font-medium text-[#682536]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        SHYN Studio Team &amp; Roles
      </h1>
      <div className="grid gap-4 md:grid-cols-3">
        {roles.map((r) => (
          <article
            key={r.role}
            className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6"
          >
            <h2
              className="text-2xl font-medium text-[#682536]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {r.role}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6E625B]">{r.scope}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
