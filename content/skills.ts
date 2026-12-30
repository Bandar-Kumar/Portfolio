/** Each star names a skill and the work that proves it. Skills with no public proof go in `alsoUsed`. */

const MM = "https://github.com/Bandar-Kumar/Medi-Mind";
const CE = "https://github.com/atulmint/Caption-Express-Agent";
const DOC = "https://github.com/Bandar-Kumar/ajaia-docs";
const ML = "https://github.com/Bandar-Kumar/ML-project";

export type SourceId = "medimind" | "caption" | "editor" | "ml" | "intern";

/** x and y are percentages of the constellation's area. */
export const sources: Record<SourceId, { name: string; x: number; y: number; major?: boolean }> = {
  medimind: { name: "MediMind", x: 31, y: 48, major: true },
  caption: { name: "Caption Express", x: 73, y: 36, major: true },
  editor: { name: "Document editor", x: 62, y: 76 },
  ml: { name: "Score predictor", x: 31, y: 93 },
  intern: { name: "Internship", x: 88, y: 84 },
};

export type Skill = {
  name: string;
  x: number;
  y: number;
  proof: { source: SourceId; text: string; href?: string; link?: string }[];
};

export const skills: Skill[] = [
  { name: "RAG", x: 13, y: 22, proof: [{ source: "medimind", text: "Answers built only from retrieved records, with citations.", href: `${MM}/tree/main/app/answering` }] },
  { name: "Hybrid search", x: 30, y: 12, proof: [{ source: "medimind", text: "Keyword, vector and reranked search, compared by measurement.", href: `${MM}/tree/main/app/retrieval` }] },
  { name: "LangGraph", x: 47, y: 20, proof: [{ source: "medimind", text: "A workflow that pauses for human approval before it exports.", href: `${MM}/tree/main/app/workflows` }] },
  { name: "Evaluation", x: 8, y: 42, proof: [{ source: "medimind", text: "Held-out test sets, frozen in advance and run once.", href: `${MM}/blob/main/docs/EVALUATION_REPORT.md` }] },
  { name: "Guardrails", x: 10, y: 62, proof: [{ source: "medimind", text: "Advice requests refused and patients kept isolated.", href: `${MM}/blob/main/docs/SECURITY.md` }] },
  { name: "Docling", x: 16, y: 80, proof: [{ source: "medimind", text: "PDF layout, tables and OCR, with page-level source tracking.", href: `${MM}/tree/main/app/ingestion` }] },
  { name: "PostgreSQL", x: 47, y: 60, proof: [
    { source: "medimind", text: "Structured facts and pgvector embeddings in one database.", href: `${MM}/tree/main/migrations` },
    { source: "editor", text: "Documents, sharing roles and version checks.", href: `${DOC}/blob/main/backend/app/models.py` },
  ] },
  { name: "Python", x: 44, y: 80, proof: [
    { source: "medimind", text: "About 32,000 lines of typed application code.", href: `${MM}/tree/main/app` },
    { source: "editor", text: "FastAPI backend with 36 tests.", href: `${DOC}/tree/main/backend` },
    { source: "ml", text: "Training and prediction pipeline.", href: `${ML}/tree/main/src` },
    { source: "intern", text: "Cleaning and analysing campaign data." },
  ] },
  { name: "Prompt design", x: 62, y: 13, proof: [{ source: "caption", text: "Prompts assembled from platform, tone and language rules.", href: `${CE}/tree/main/src/services` }] },
  { name: "LLM APIs", x: 80, y: 12, proof: [{ source: "caption", text: "A two-step pipeline with structured JSON output.", href: `${CE}/tree/main/src/services` }] },
  { name: "React", x: 92, y: 30, proof: [
    { source: "caption", text: "The add-on's panel inside Adobe Express.", href: `${CE}/blob/main/src/ui/App.tsx` },
    { source: "editor", text: "The editor's interface.", href: `${DOC}/tree/main/frontend/src` },
  ] },
  { name: "TypeScript", x: 86, y: 56, proof: [
    { source: "caption", text: "The whole add-on, including its canvas code.", href: `${CE}/tree/main/src` },
    { source: "editor", text: "An autosave queue with conflict handling.", href: `${DOC}/blob/main/frontend/src/autosaver.ts` },
  ] },
  { name: "FastAPI", x: 74, y: 90, proof: [{ source: "editor", text: "One service for the API and the web app.", href: `${DOC}/tree/main/backend/app` }] },
  { name: "scikit-learn", x: 13, y: 95, proof: [{ source: "ml", text: "Preprocessing pipelines and a comparison of regression models.", href: `${ML}/tree/main/src/components` }] },
  { name: "Power BI", x: 92, y: 70, proof: [{ source: "intern", text: "Interactive KPI dashboards for stakeholders." }] },
];

export const alsoUsed = ["SQL", "Docker", "GitHub Actions", "SQLAlchemy", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Excel", "Tableau", "Git", "Linux", "Postman", "C", "C++"];
