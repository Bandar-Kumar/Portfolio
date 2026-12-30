import type { Metadata } from "next";
import Contact from "@/components/Contact";
import Portrait from "@/components/Portrait";

export const metadata: Metadata = {
  title: "About",
  description: "Gourav Kumar: NSUT engineering graduate, AI engineer, trek leader and photographer.",
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <>
      <section data-view="explorer" className="scene">
        <div className="col">
          <Portrait />
          <h1>About me</h1>
          <p className="lede">I&rsquo;m an engineer from Delhi who likes knowing why something works, and being able to show it.</p>
        </div>
      </section>
      <section data-view="timeline" className="scene tall">
        <div className="col prose">
          <h2>How I got here</h2>
          <p>I graduated from Netaji Subhas University of Technology in December 2026 with a B.Tech in Electronics and Communication Engineering.</p>
          <p>In 2025 I interned as a data scientist at Samridhh Vyapar. I cleaned campaign data, looked for trends in it and built dashboards to share the findings with stakeholders.</p>
          <p>In 2026 I was part of the team that won the Connected Workflows category of the Adobe Express Add-On Hackathon. In my final months at NSUT I built MediMind, to find out what it takes to make an AI system people can check.</p>
          <h2>How I work</h2>
          <p>I write down decisions and the reasons for them. I set targets before I measure, and I publish the results that miss as well as the ones that pass.</p>
          <p>I use AI coding tools, and I review and test what they produce.</p>
          <h2>Away from the keyboard</h2>
          <p>I&rsquo;ve led more than 15 trips and treks across North and East India since 2024.</p>
          <p>At NSUT I was president of the Open Mic Society from 2023 to 2025, and led photography for the Subhasha Society, covering festivals with more than 50,000 attendees.</p>
        </div>
      </section>
      <Contact />
    </>
  );
}
