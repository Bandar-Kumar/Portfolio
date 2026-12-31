"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

export default function Nav() {
  const path = usePathname();
  const here = (p: string) => (path.startsWith(p) ? "page" : undefined);
  return (
    <header className="nav" data-home={path === "/"}>
      <Link href="/" className="nav-name">{site.name}</Link>
      <nav aria-label="Main">
        <Link href="/#work" aria-current={here("/work")}>Work</Link>
        <Link href="/about/" aria-current={here("/about")}>About</Link>
        <Link href="/brief/" aria-current={here("/brief")}>Brief</Link>
        <a href={site.resume} target="_blank" rel="noopener">Resume</a>
        <Link href="/#contact">Contact</Link>
      </nav>
    </header>
  );
}
