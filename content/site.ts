/** Everything the site says about Gourav lives in content/. Edit here; the pages update themselves. */

export const site = {
  name: "Gourav Kumar",
  role: "AI engineer",
  description:
    "Gourav Kumar is an AI engineer who builds evidence-linked AI systems. Projects include MediMind, a medical record assistant that cites its sources, and Caption Express, an award-winning Adobe Express add-on.",
  email: "gourav.kumar.ug22@nsut.ac.in",
  github: "https://github.com/Bandar-Kumar",
  /** Add the full URL and a LinkedIn link appears in the contact section, brief and footer. */
  linkedin: "",
  /**
   * Free key from https://web3forms.com (enter your email there and they send it to you).
   * It is designed to be public. While empty, the contact form opens the visitor's own mail app.
   */
  formKey: "df7371ac-adf3-4aac-8715-d27c4ac6c7fb",
  resume: "/Gourav-Kumar-Resume.pdf",
  /** Used in the sitemap and social previews. Vercel supplies its address; set NEXT_PUBLIC_SITE_URL for a custom domain. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
};

export const certificate = "https://drive.google.com/file/d/1YK_p9YIwbGmPd5CrZRj7xw4kB7Wf7AuE/view";

export type Milestone = { when: string; title: string; detail: string; href?: string; link?: string };

export const timeline: Milestone[] = [
  {
    when: "Nov 2022",
    title: "Netaji Subhas University of Technology",
    detail: "Started a B.Tech in Electronics and Communication Engineering in Delhi.",
  },
  {
    when: "2023 – 2025",
    title: "President, Open Mic Society",
    detail: "Ran 15+ university events and mentored 50+ students.",
  },
  {
    when: "Since 2024",
    title: "Travel instructor",
    detail: "Led 15+ trips and treks across North and East India for several companies.",
  },
  {
    when: "Apr – Oct 2025",
    title: "Data Scientist Intern, Samridhh Vyapar",
    detail:
      "Cleaned and analysed marketing campaign data with Python, SQL and Excel, and built Power BI dashboards for stakeholders. Received a Letter of Appreciation.",
  },
  {
    when: "2026",
    title: "1st place, Adobe Express Add-On Hackathon",
    detail: "Won the Connected Workflows category at the grand finale with Caption Express.",
    href: certificate,
    link: "See the certificate",
  },
  {
    when: "Nov – Dec 2026",
    title: "Built MediMind",
    detail: "Took it from first design document to a tested, evaluated prototype.",
    href: "https://github.com/Bandar-Kumar/Medi-Mind/blob/main/SUMMARY.md",
    link: "Read the daily log",
  },
  {
    when: "Dec 2026",
    title: "Graduated from NSUT",
    detail: "B.Tech, Electronics and Communication Engineering.",
  },
];
