import Link from "next/link";
import Constellation from "@/components/Constellation";
import Contact from "@/components/Contact";
import Portrait from "@/components/Portrait";
import ToneDial from "@/components/ToneDial";
import { alsoBuilt, projects } from "@/content/projects";
import { certificate, site, timeline } from "@/content/site";

export default function Home() {
  const [medimind, caption] = projects;
  return (
    <>
      <section data-view="arrival" className="scene arrival">
        <div className="col">
          <h1>{site.name}</h1>
          <p className="lede">AI engineer. I build AI that shows where its answers come from.</p>
          <p className="actions">
            <a className="begin" href="#explorer">Begin journey</a>
            <Link href="/brief/">Short on time? Read the brief</Link>
          </p>
        </div>
      </section>

      <section id="explorer" data-nav="about" data-view="explorer" className="scene">
        <div className="col">
          <Portrait />
          <h2>I like finding the way through</h2>
          <p>
            I&rsquo;m Gourav, an engineer from Delhi. I studied electronics and communication at NSUT, worked with data as an intern,
            and found my direction in generative AI: retrieval, agent workflows, and the checks that make them trustworthy.
          </p>
          <p>
            I like problems where a confident wrong answer does real harm. That&rsquo;s why I built MediMind, and why I measure what
            I build and publish the misses too.
          </p>
          <dl className="facts">
            <div><dt>2026</dt><dd>B.Tech in Electronics and Communication, NSUT</dd></div>
            <div><dt>1st</dt><dd>place in Connected Workflows, Adobe Express Add-On Hackathon</dd></div>
            <div><dt>2025</dt><dd>Data Scientist Intern at Samridhh Vyapar</dd></div>
            <div><dt>50+</dt><dd>students mentored as president of NSUT&rsquo;s Open Mic Society</dd></div>
          </dl>
          <p>Away from the keyboard the exploring is literal: I&rsquo;ve led more than 15 trips and treks across North and East India.</p>
          <p><Link href="/about/">More about me</Link></p>
        </div>
      </section>

      <section id="work" data-nav="work" data-view="gate" className="scene gate">
        <h2>Two worlds ahead</h2>
        <p>One proves its answers. One won its category.</p>
      </section>

      <section data-nav="work" data-view="medimind" className="scene world">
        <div className="col">
          <h2>{medimind.name}</h2>
          <p className="lede">{medimind.summary}</p>
          <ul className="points">{medimind.highlights?.map((h) => <li key={h}>{h}</li>)}</ul>
          <dl className="facts">
            <div><dt>1.0</dt><dd>citation precision on 167 held-out synthetic questions</dd></div>
            <div><dt>0 of 320</dt><dd>attack questions accepted</dd></div>
          </dl>
          <p className="actions">
            <Link className="begin" href="/work/medimind/">Explore MediMind</Link>
            <a href={medimind.links[0].href} target="_blank" rel="noopener">Source code</a>
          </p>
        </div>
      </section>

      <section data-nav="work" data-view="caption" className="scene world right">
        <div className="col">
          <h2>{caption.name}</h2>
          <p className="lede">{caption.summary}</p>
          <p>1st place, Connected Workflows category, Adobe Express Add-On Hackathon 2026. Built with a team.</p>
          <ToneDial />
          <p className="actions">
            <Link className="begin" href="/work/caption-express/">Explore Caption Express</Link>
            <a href={caption.links[0].href} target="_blank" rel="noopener">Source code</a>
            <a href={certificate} target="_blank" rel="noopener">Certificate</a>
          </p>
        </div>
      </section>

      <section id="skills" data-nav="work" data-view="stars" className="scene wide">
        <h2>Every skill leads back to its proof</h2>
        <p className="intro">Pick a star to see where I used it.</p>
        <Constellation />
        <div className="also-built">
          <h3>Also built</h3>
          <ul>
            {alsoBuilt.map((p) => (
              <li key={p.name}><a href={p.href} target="_blank" rel="noopener">{p.name}</a> {p.detail}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="timeline" data-nav="about" data-view="timeline" className="scene tall">
        <div className="col">
          <h2>The path so far</h2>
          <ol className="timeline">
            {timeline.map((m) => (
              <li key={m.title}>
                <span className="when">{m.when}</span>
                <div>
                  <h3>{m.title}</h3>
                  <p>{m.detail}</p>
                  {m.href && <a href={m.href} target="_blank" rel="noopener">{m.link}</a>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Contact />
    </>
  );
}
