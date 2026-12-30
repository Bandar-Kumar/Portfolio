import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToneDial from "@/components/ToneDial";
import Trace from "@/components/Trace";
import { projects } from "@/content/projects";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.name} case study`, description: p.summary, alternates: { canonical: `/work/${slug}/` } } : {};
}

export default async function Work({ params }: Props) {
  const { slug } = await params;
  const at = projects.findIndex((x) => x.slug === slug);
  const p = projects[at];
  if (!p) notFound();
  const next = projects[(at + 1) % projects.length];
  return (
    <article className="case">
      <header data-view={p.view} className={`scene world ${p.view === "caption" ? "right" : ""}`}>
        <div className="col">
          <h1>{p.name}</h1>
          <p className="lede">{p.summary}</p>
          <p>{p.context}</p>
          {slug === "caption-express" && <ToneDial />}
          <p className="actions">
            {p.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}
          </p>
        </div>
      </header>

      <div className="sheet">
        <section className="split">
          <div><h2>The problem</h2>{p.problem.map((t) => <p key={t}>{t}</p>)}</div>
          <div><h2>The approach</h2>{p.solution.map((t) => <p key={t}>{t}</p>)}</div>
        </section>

        {slug === "medimind" && (
          <section>
            <h2>Follow an answer back</h2>
            <Trace />
          </section>
        )}

        <section>
          <h2>How it works</h2>
          <ol className="pipeline">
            {p.pipeline.map((s) => <li key={s.step}><h3>{s.step}</h3><p>{s.detail}</p></li>)}
          </ol>
          <p className="stack">Built with {p.stack.join(", ")}.</p>
        </section>

        <section>
          <h2>What matters in it</h2>
          <dl className="features">
            {p.features.map((f) => <div key={f.title}><dt>{f.title}</dt><dd>{f.detail}</dd></div>)}
          </dl>
        </section>

        {p.setback && (
          <section className="setback">
            <div>
              <h2>{p.setback.title}</h2>
              {p.setback.body.map((t) => <p key={t}>{t}</p>)}
            </div>
            <figure>
              <p><span>{p.setback.before}</span><span className="sr"> improved to </span><span>{p.setback.after}</span></p>
              <figcaption>{p.setback.caption} <a href={p.setback.source.href} target="_blank" rel="noopener">{p.setback.source.label}</a></figcaption>
            </figure>
          </section>
        )}

        <section>
          <h2>Results</h2>
          <dl className="results">
            {p.results.map((r) => (
              <div key={r.label}>
                <dt>{r.value}</dt>
                <dd>{r.label}<a href={r.source.href} target="_blank" rel="noopener">{r.source.label}</a></dd>
              </div>
            ))}
          </dl>
          <p className="note">{p.resultsNote}</p>
        </section>

        <section>
          <h2>Known limits</h2>
          <ul className="limits">{p.limits.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <nav className="onward" aria-label="More work">
          <Link href={`/work/${next.slug}/`}>Next: {next.name}</Link>
          <Link href="/#contact">Get in touch</Link>
        </nav>
      </div>
    </article>
  );
}
