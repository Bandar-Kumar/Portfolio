import Interest from "./Interest";
import { site } from "@/content/site";

export default function Contact() {
  return (
    <section id="contact" data-nav="contact" data-view="lattice" className="scene contact">
      <div className="contact-text">
        <h2>Send a signal</h2>
        <p>I&rsquo;m looking for a first role in AI engineering, generative AI or data science.</p>
        <Interest />
        <a className="mail" href={`mailto:${site.email}`}>{site.email}</a>
        <p className="links">
          <a href={site.github} target="_blank" rel="noopener">GitHub</a>
          {site.linkedin && <a href={site.linkedin} target="_blank" rel="noopener">LinkedIn</a>}
          <a href={site.resume} target="_blank" rel="noopener">Resume (PDF)</a>
        </p>
      </div>
    </section>
  );
}
