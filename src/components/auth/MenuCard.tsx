const courses = [
  { item: "Compare packages", note: "menus and price per guest" },
  { item: "Book your date", note: "the caterer confirms" },
  { item: "Track the event", note: "from prep to service" },
  { item: "Pay after", note: "once the food is served" },
];

// Printed-menu motif: item names joined to their notes by dotted leaders.
export function MenuCard() {
  return (
    <div className="relative w-full max-w-sm rounded-sm bg-[#fbf8ef] px-8 py-9 text-ink shadow-[0_24px_60px_-20px_rgba(10,30,20,0.55)]">
      <div className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-brass/50" />
      <p className="text-center font-heading text-xl text-leaf">The CaterPro menu</p>
      <p className="mt-1 text-center text-sm text-muted-foreground">Served in four courses</p>
      <ol className="mt-7 space-y-4">
        {courses.map(({ item, note }) => (
          <li key={item} className="flex items-baseline gap-2 text-[0.95rem]">
            <span className="font-medium whitespace-nowrap">{item}</span>
            <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-3px] border-b-2 border-dotted border-ink/25" />
            <span className="text-right text-sm text-muted-foreground">{note}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
