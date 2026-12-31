"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";

export default function Nav() {
  const path = usePathname();
  const [section, setSection] = useState("");

  // On the home page, follow the section that crosses a line 40% down the screen (its data-nav names a menu item).
  useEffect(() => {
    if (path !== "/") return;
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setSection((e.target as HTMLElement).dataset.nav ?? "");
    }, { rootMargin: "-40% 0px -60% 0px" });
    document.querySelectorAll("main section[data-view]").forEach((el) => seen.observe(el));
    return () => { seen.disconnect(); setSection(""); };
  }, [path]);

  const here = (name: string) =>
    path === "/" ? (section === name ? "location" : undefined) : path.startsWith(`/${name}/`) ? "page" : undefined;
  return (
    <header className="nav" data-home={path === "/"}>
      <Link href="/" className="nav-name">{site.name}</Link>
      <nav aria-label="Main">
        <Link href="/#work" aria-current={here("work")}>Work</Link>
        <Link href="/about/" aria-current={here("about")}>About</Link>
        <Link href="/brief/" aria-current={here("brief")}>Brief</Link>
        <a href={site.resume} target="_blank" rel="noopener">Resume</a>
        <Link href="/#contact" aria-current={here("contact")}>Contact</Link>
      </nav>
    </header>
  );
}
