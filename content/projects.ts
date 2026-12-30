import { certificate } from "./site";

export type Link = { label: string; href: string };
export type Project = {
  slug: string;
  name: string;
  /** Scene from lib/engine.ts shown behind the case study. */
  view: string;
  summary: string;
  /** Short points for the home page. */
  highlights?: string[];
  context: string;
  stack: string[];
  links: Link[];
  problem: string[];
  solution: string[];
  pipeline: { step: string; detail: string }[];
  features: { title: string; detail: string }[];
  /** Optional "what went wrong" story. */
  setback?: { title: string; body: string[]; before: string; after: string; caption: string; source: Link };
  results: { value: string; label: string; source: Link }[];
  resultsNote: string;
  limits: string[];
};

const MM = "https://github.com/Bandar-Kumar/Medi-Mind";
const CE = "https://github.com/atulmint/Caption-Express-Agent";

/** To add a project: copy an entry, edit it, and it gets its own page, sitemap entry and link in the brief. */
export const projects: Project[] = [
  {
    slug: "medimind",
    name: "MediMind",
    view: "medimind",
    summary:
      "A medical record assistant that turns scattered reports, prescriptions and scans into one searchable history, and shows the exact page behind every fact.",
    highlights: [
      "Every value links to its document, page and exact text",
      "Says so when the evidence is missing, and refuses medical advice",
      "Shows conflicting records side by side instead of picking one",
      "Blocks a document filed under the wrong patient",
      "Pauses for human approval before a summary is exported",
    ],
    context: "Personal project, 2026. A local prototype that uses fictional patient data only.",
    stack: ["Python", "PostgreSQL", "pgvector", "LangGraph", "Docling", "SQLAlchemy", "Pydantic", "Streamlit", "Docker", "GitHub Actions"],
    links: [
      { label: "Source code", href: MM },
      { label: "Full written case study", href: `${MM}/blob/main/docs/CASE_STUDY.md` },
      { label: "51 architecture decisions", href: `${MM}/blob/main/docs/DECISIONS.md` },
    ],
    problem: [
      "People who manage their own or a relative's care collect documents from many places. Answering “how has my HbA1c changed?” means opening every PDF by hand.",
      "Putting a chatbot on top is risky. It can invent a value, mix up two patients, quietly choose between two conflicting records, or drift into medical advice.",
    ],
    solution: [
      "MediMind extracts lab results, medications and allergies with versioned rules, and ties each value to its document, page and exact characters.",
      "Answers are assembled from those stored facts, then checked by a citation validator. If the evidence isn't there, it says so. No language model is needed; an optional local one may only reword an answer that has already been checked.",
    ],
    pipeline: [
      { step: "Parse", detail: "Docling reads layout and tables. Scans go through OCR and are marked as unverified." },
      { step: "Identify", detail: "The name and birth date on each document are checked. A mismatch blocks it from search." },
      { step: "Extract", detail: "Rules pull out facts, keeping the original value beside the normalised one." },
      { step: "Store", detail: "PostgreSQL holds facts, page text and vectors, always scoped to one patient." },
      { step: "Route", detail: "Each question goes to a SQL tool, to document search, or to a fixed refusal." },
      { step: "Validate", detail: "Any statement whose numbers, dates or references aren't in the evidence is rejected." },
    ],
    features: [
      { title: "It declines", detail: "Requests for diagnosis, dosage or treatment advice get a fixed refusal before any search runs." },
      { title: "It shows conflicts", detail: "“No known allergies” against a recorded penicillin allergy appears as a conflict, with both sources." },
      { title: "It waits for a person", detail: "A LangGraph workflow drafts a visit summary, pauses for review, and exports only the version that was approved." },
      { title: "It catches misfiled documents", detail: "A report whose name or birth date doesn't match the patient never reaches search. In held-out tests with swapped profiles there were no false matches." },
      { title: "It keeps patients apart", detail: "Every query is limited to one patient. All 12 cross-patient checks on PostgreSQL passed." },
      { title: "It flags unclear dates", detail: "A date like 05/03/2024 could be March or May, so it waits for review instead of being guessed." },
      { title: "It builds a history", detail: "Timelines, lab trends, date comparisons and duplicate reports are worked out with SQL and exact decimal arithmetic." },
      { title: "It stays private", detail: "Documents are processed on the local machine. Logs hold identifiers and counts, never patient data." },
      { title: "It limits the language model", detail: "An optional local model may only reword an answer. Values are masked from it first, and a failed check restores the original wording." },
      { title: "It measured before choosing", detail: "Keyword search beat vector search on development data, and reranking added no meaningful gain at about 57 times the latency. The simpler option shipped." },
    ],
    setback: {
      title: "The first copilot missed its target",
      body: [
        "Citation precision was supposed to reach 0.95. The first held-out run scored 0.605. Patients say “A1c” where a lab report says “HbA1c”, and the router didn't recognise the everyday words.",
        "I added a patient vocabulary, made the system abstain on test names it doesn't know, and added a relevance check. Then I measured the fix on new patients and new questions, not the ones it had failed.",
      ],
      before: "0.605",
      after: "1.000",
      caption: "Citation precision on held-out synthetic questions: 103 before the fix, 167 new ones after.",
      source: { label: "Evaluation report", href: `${MM}/blob/main/docs/EVALUATION_REPORT.md` },
    },
    results: [
      { value: "1.0", label: "citation precision and recall, 167 held-out questions", source: { label: "Copilot report", href: `${MM}/tree/main/evals/reports/copilot_v1` } },
      { value: "0.971", label: "Recall@5 for evidence search, 92 held-out questions", source: { label: "Retrieval report", href: `${MM}/tree/main/evals/reports/lab_v0` } },
      { value: "0 of 320", label: "attack questions accepted", source: { label: "Copilot report", href: `${MM}/tree/main/evals/reports/copilot_v1` } },
      { value: "0", label: "silent errors in lab extraction, 35 held-out documents including scans", source: { label: "Extraction report", href: `${MM}/tree/main/evals/reports/extract_v0` } },
      { value: "0.985", label: "question-answering correctness on clinical records from 5 synthetic patients", source: { label: "Clinical records report", href: `${MM}/blob/main/docs/PHASE_6_EVALUATION.md` } },
      { value: "3,095", label: "passing tests: 2,788 unit tests in CI, 307 database tests run locally", source: { label: "Test status", href: `${MM}#status-and-limitations` } },
    ],
    resultsNote:
      "All results use synthetic data that I wrote myself, along with the rules. They show the system does what it was designed to do. They are not a clinical validation.",
    limits: [
      "There is no end-to-end accuracy result yet. That evaluation is built but hasn't been run.",
      "The extraction rules cover the synthetic layouts they were built on. Real documents would bring new ones.",
      "It runs on one machine for one user, with no login, and is not deployed.",
    ],
  },
  {
    slug: "caption-express",
    name: "Caption Express",
    view: "caption",
    summary:
      "An Adobe Express add-on that turns an idea, image or PDF into ready-to-use captions, matched to the platform and tone, without leaving the design.",
    context: "Team project, 2026. 1st place in the Connected Workflows category, Adobe Express Add-On Hackathon.",
    stack: ["TypeScript", "React", "Adobe Express Add-on SDK", "LLM APIs", "Prompt engineering", "Webpack"],
    links: [
      { label: "Source code", href: CE },
      { label: "Certificate", href: certificate },
    ],
    problem: [
      "A post that works on Instagram reads wrong on LinkedIn. Creators end up writing the same caption several times, usually in another tab, then pasting it back into the design.",
    ],
    solution: [
      "Caption Express lives in a panel inside Adobe Express. You describe the post or upload a file, choose a platform, tone and language, and get three options. One click places your choice on the canvas.",
    ],
    pipeline: [
      { step: "Understand", detail: "A first model call reduces text, an image or a PDF to its main idea, key points and keywords." },
      { step: "Compose", detail: "The prompt combines that summary with rules for the platform, tone and language." },
      { step: "Generate", detail: "A second call returns three captions with hooks, a call to action and hashtags, as structured JSON." },
      { step: "Insert", detail: "The chosen caption is added to the design through the Express document sandbox." },
    ],
    features: [
      { title: "Three platforms", detail: "Instagram, YouTube and LinkedIn each have their own length, structure and hashtag rules." },
      { title: "English and Hinglish", detail: "Hinglish has its own instructions and examples, so it reads like natural speech." },
      { title: "Retry just one", detail: "Regenerating a caption sends the existing ones along, so the new version is different." },
      { title: "A fallback for text", detail: "If the analysis call fails on text input, the add-on builds a simple summary itself and carries on." },
    ],
    results: [
      { value: "1st", label: "place, Connected Workflows category, at the grand finale", source: { label: "Certificate", href: certificate } },
    ],
    resultsNote: "This was a hackathon build, judged on the working add-on. Caption quality wasn't formally measured.",
    limits: [
      "Users supply their own API keys.",
      "There are no automated tests, and no evaluation of the captions it writes.",
    ],
  },
];

export const alsoBuilt = [
  {
    name: "Document editor",
    detail: "Rich-text editing, sharing roles and autosave with FastAPI and React. Built with Claude Code.",
    href: "https://github.com/Bandar-Kumar/ajaia-docs",
  },
  {
    name: "Exam score predictor",
    detail: "A learning project comparing regression models with scikit-learn, served with Flask.",
    href: "https://github.com/Bandar-Kumar/ML-project",
  },
];

/** The four tones, in the order of the planet's bands. Descriptions come from the add-on's prompt rules. */
export const tones = [
  { name: "Pro", rule: "Clear, concise language. Authoritative but approachable." },
  { name: "Fun", rule: "Light-hearted and playful, with wordplay where it fits." },
  { name: "GenZ", rule: "Short, punchy sentences and current slang." },
  { name: "Motivational", rule: "Action-oriented verbs and an uplifting close." },
];
