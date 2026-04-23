import Link from "next/link";

const links = [
  { href: "/", label: "Today" },
  { href: "/tasks", label: "Tasks" },
  { href: "/history", label: "History" },
];

export function Nav() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="font-semibold tracking-tight">
          CHEMECR
        </Link>
        <nav className="flex gap-4 text-sm text-neutral-600">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="hover:text-neutral-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
