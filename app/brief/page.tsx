import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/projects";
import { certificate, site } from "@/content/site";

export const metadata: Metadata = {
  title: "The one-minute brief",
  description: "Gourav Kumar's projects, experience and contact details on one page.",
  alternates: { canonical: "/brief/" },
};

export default function Brief() {
  return (
    <article className="brief">
      <h1>{site.name}</h1>
      <p className="lede">AI engineer, NSUT graduate (2026), based in Delhi. Looking for a first role in AI engineering, generative AI or data science.</p>
      <p className="links">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github}>GitHub</a>
        {site.linkedin && <a href={site.linkedin}>LinkedIn</a>}
        <a href={site.resume}>Resume (PDF)</a>
      </p>
      <h2>Projects</h2>
      {projects.map((p) => (
        <section key={p.slug}>
          <h3><Link href={`/work/${p.slug}/`}>{p.name}</Link></h3>
          <p>{p.summary}</p>
          <p className="quiet">{p.context}</p>
          {p.highlights && <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
          <ul>{p.results.map((r) => <li key={r.label}>{r.value} {r.label}</li>)}</ul>
          <p className="quiet">{p.stack.join(", ")}</p>
        </section>
      ))}
      <h2>Experience</h2>
      <section>
        <h3>Data Scientist Intern, Samridhh Vyapar</h3>
        <p className="quiet">April to October 2025, Delhi</p>
        <p>Prepared and analysed campaign data with Python, SQL and Excel, and built Power BI dashboards. Received a Letter of Appreciation.</p>
      </section>
      <h2>Education and awards</h2>
      <ul>
        <li>B.Tech, Electronics and Communication Engineering, Netaji Subhas University of Technology, 2022 to 2026</li>
        <li><a href={certificate}>1st place, Connected Workflows category</a>, Adobe Express Add-On Hackathon 2026</li>
      </ul>
      <h2>Leadership</h2>
      <ul>
        <li>President, Open Mic Society, NSUT, 2023 to 2025: 15+ events, 50+ students mentored</li>
        <li>Photography Head, Subhasha Society</li>
        <li>Travel instructor since 2024: 15+ trips and treks</li>
      </ul>
    </article>
  );
}
