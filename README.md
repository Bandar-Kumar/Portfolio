# Gourav Kumar: portfolio

A cinematic portfolio built with Next.js, TypeScript and WebGL2 shaders. Every scene is computed in the browser; there are no 3D models or videos.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # static site in out/

## Editing

| To change | Edit |
|---|---|
| Email, LinkedIn, timeline | `content/site.ts` |
| Projects (each entry gets its own page) | `content/projects.ts` |
| Skills and their proof | `content/skills.ts` |
| Contact form delivery | `formKey` in `content/site.ts` |
| Your photo | add `public/photo.jpg` |
| Resume | replace `public/Gourav-Kumar-Resume.pdf` |
| Camera position and scene per section | `lib/engine.ts` (`VIEWS`) |
| The visuals | `lib/shaders.ts` |

Before deploying, set `NEXT_PUBLIC_SITE_URL` to the site's address so the sitemap and social previews use it.

`public/poster.jpg` is the still shown while the scene loads, or when WebGL2 is unavailable.
