# Yashvi Portfolio Studio – CMS update

## Included
- Expanded Portfolio Studio for Hero, About, Skills, Projects, Experience, Contact, Footer, Appearance and Sections.
- JSON list editing for repeatable content (skills, projects, experience, section visibility/order).
- Draft saving and explicit publishing.
- Responsive draft preview panel (content-focused preview, not a full interactive clone of the public page).
- Published-version history and restore-to-draft workflow.
- Public site now reads published About, Skills, Projects, Experience, Contact, Footer and section visibility data, with existing hardcoded content as fallbacks.

## Before using
1. Back up your current project and Supabase database.
2. Keep `.env.local` local; never add it to Git.
3. In Supabase SQL Editor, run `supabase_portfolio_cms_migration.sql` from this project.
4. Confirm the `portfolio_content` table and existing `publish_portfolio_content()` function exist from the earlier setup.
5. Install dependencies with `npm install` and run `npm run dev`.
6. Sign in as the configured portfolio admin and open `/admin/content`.
7. Start from Overview. Edit the content modules, click Save draft, then Publish when ready.

## Editing repeatable data
Skills, Projects, Experience and Sections use JSON arrays. Edit the JSON in the module, then click **Apply changes**, then **Save draft**. A JSON syntax error prevents applying malformed data.

Suggested shapes:

### Skills
```json
[
  {"category":"Languages","items":["Java","Python","JavaScript"]}
]
```

### Projects
```json
[
  {"name":"Project name","type":"Project category","description":"Description","tags":["React","Supabase"],"github":"https://github.com/your-user/project","accent":"violet"}
]
```

### Experience
```json
[
  {"date":"2026 — PRESENT","title":"Role or milestone","subtitle":"Organization or qualification","description":"Details"}
]
```

### Sections
```json
[
  {"id":"about","label":"About","visible":true},
  {"id":"skills","label":"Skills","visible":true},
  {"id":"projects","label":"Projects","visible":true},
  {"id":"experience","label":"Journey","visible":true},
  {"id":"contact","label":"Contact","visible":true}
]
```

## Important scope notes
- Appearance settings are saved and a theme sample is shown in the editor. Applying all theme variables to every public component is a follow-up integration task.
- The preview is a responsive content preview, not yet a pixel-perfect, click-to-edit iframe of the live website.
- Image uploads/media library, drag-and-drop sorting, full undo/redo, autosave, and public-facing education-specific components are not included in this first CMS build.
- Do not publish until you have checked the draft preview and public website.
