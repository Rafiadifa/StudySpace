# StudyHub — project guide

Personal exam-prep **study website**: static HTML/CSS/JS, hosted on **GitHub Pages**.
Owner: Rafi Adifa Maulana. The June 2026 finals are past. Spatial Structure & Digital Construction is active under Architecture. Earlier STEM work is archived in place. Keep this guide and CLAUDE.md synchronized.

## Workflow / hosting — IMPORTANT
- GitHub repo: `github.com/Rafiadifa/StudySpace` → GitHub Pages.
- **The user pushes manually via the GitHub Desktop app. Do NOT run git push / commit unless asked.** After making changes, just tell them to "push via GitHub Desktop."
- **Local-only folders** (in `.gitignore`, ~hundreds of MB, large/copyrighted — never commit): `materials/cpp/`, `materials/calculus/`, `materials/linear-algebra/`, `materials/management/`, `materials/chinese/`, `materials/korean/`. They hold the real course PDFs **including past exams** — use them to ground new content. (They were once deleted off GitHub and pulled-deleted locally; recovered from git history — keep them gitignored.)
- Real past finals to match difficulty against: `materials/calculus/Final2025S.pdf`, `materials/linear-algebra/past Finals/`. The finals are **hard, multi-part synthesis**; the practice was mostly easy/moderate, so new content should ramp toward exam difficulty.

## Site map and publishing

- The root index.html links to Architecture, Language and Humanities, followed by a separate STEM archive link. Shared style.css defines subject colours, responsive layouts, answer controls, print rules and dark mode. The theme key is studyhub_theme. Shared CSS hides the topbar date and exam countdowns.
- Plain HTML, CSS and browser JS. No package install or app server is needed. The GitHub Actions workflow in .github/workflows/jekyll-gh-pages.yml builds the root with Jekyll and deploys to Pages on pushes to main or manual dispatch. Keep URLs relative for the StudySpace project path. The local preview configuration uses port 8765.
- The six subject folders under the ignored materials/ directory stay local. Tracked files under content/ (including homework images) ship with the site. Check what belongs in public assets before adding source material.

### Architecture

hub/architecture.html lists Spatial Structure & Digital Construction (空间结构与数字化建造, Fall 2026). The dc panel uses --dc, dc- card IDs and studyhub_arch_subj. The 12 pages live in content/architecture/digital-construction/ and link back with ../../../hub/architecture.html and ../../../style.css where applicable.

- moments_stress.html and beam_diagrams.html are standalone visual workbooks with their own styles, back bars and theme controls. shear_beam_check.html has shuffled choices, hints and per-question reveals.
- week6_hard.html covers beam forces. hw6_guided.html introduces step checks, hints and detailed reveals. week7_ch4.html connects calculus to section properties and bending stress.
- structural_mechanics.html covers geometric composition, constraint counting, instantaneous hinges, determinacy, multi-span beams and Euler buckling. sysFig() draws structural systems.
- week8_section_strength.html combines a seven-part lesson, guided homework and 12 extra problems. week9_solutions.html works through bending diagrams, normal stress, cantilever checks and section design.
- column_buckling.html covers deformation, stability and limits of Euler theory with six practice problems. mechanics_midterm.html covers Weeks 1–9 and stability with 13 problems, elapsed time and a 39-mark rubric unlocked on submission.
- week10_geometry.html uses assets/week10/figure-1.png through figure-12.png for the homework plus eight additional practice problems. Keep the numbered paths intact.
- Guided pages using js/guided-sidebar.js build navigation from the page DOM. Keep section markers (.sec-eyebrow with sec- IDs), unique .problem IDs and .pstate progress indicators. Add data-side labels to include lesson blocks. Preserve the mobile drawer.

### Language and Humanities

- hub/language.html leads to content/language/chinese/index.html. The Korean and English folders share content/language/course.js and course.css, with separate data.js files. Korean follows the original Two Ponds SNU Korean 1A alphabet + eight unit themes with original campus lessons and a Hangul builder. The main source is materials/korean/SNU-Korean-1A.pdf (English Student’s Book). The scan includes a cover, so PDF page = printed page + 1. Load korean/textbook.js after data.js and before course.js. Preserve card keys, assignment notes and printed page references. korean/reader.html uses reader.js and ko_snu_reader_v1. The private materials/korean/reader/ package includes book.js (glossary, dialogues, scripts and checks) and 261 numbered JPEG scans. Load korean/official.js before the reader and Korean course. Original Student’s Book audio comes from https://www.twoponds.co.kr/en/snu (1A_SB.zip, tracks 02–89). Keep reader/audio/track-NN.mp3 inside the ignored materials/korean folder. The reader/audio/lines folder holds private MP3 cuts for the 32 speaking and listening tracks. Names use line-TRACK-TURN-PART.mp3 with one-based turns across scripts, part 0 for the whole turn and positive parts for individual sentences. Preserve transcript order and sentence boundaries. Device speech is opt-in for supplementary exercises only. Keep the entire package ignored and its glossary order stable. Local pages load it automatically. The hosted reader accepts a folder selection and parses the data without uploading it. English emphasises IELTS Academic writing and speaking, with local drafts and opt-in microphone recording. Keep personal scores and recordings out of Git. Preserve ko_snu1_v1 and en_advanced_v1 localStorage keys and stable unit/task order. For an additional language, use a sibling folder with its own index, data and storage prefix. Link it from the language hub. Avoid coupling other languages to Chinese-specific helpers.
- Chinese uses css/chinese.css, js/data.js (VOCAB, GRAMMAR, EXERCISES) and js/store.js (lesson and part-of-speech filters, decks and spaced repetition). The main track includes vocab, flashcards, grammar, exercises, review, writing and mock papers. Preserve zh_decks and zh_srs. hsk.html has its own level selector.
- boya.html uses js/boya_vocab.js, js/boya_lessons.js and js/boya_dialogs.js. The companion pages are boya_flashcards.html, boya_exercises.html, boya_review.html and boya_writing.html. Boya tracks its own lesson, decks, known words and reviews under boya_ keys.
- hub/humanities.html links to content/humanities/management/ with concepts.html, cases.html, mock.html (two-hour framework exam with answer export) and notes.html (local slide paths and a DRIVE fallback configuration).

### STEM archive and saved progress

- hub/stem.html remains the working archive for content/stem/ (calc, la, cpp, other and cheatsheet.html). It includes daily problems, mock exams, theory and computation guides, the grade calculator, interactive C++ exercises and projects. The Calculus archive includes jun22_series_hw13.html. Keep existing URLs, card IDs and back links stable. Archiving changes homepage placement only. Pages remain public and interactive.
- STEM and Architecture implement similar hub scripts separately. Both use studyhub_done, studyhub_sr, studyhub_log, studyhub_review, studyhub_timing and studyhub_timing_pending on the same origin. Keep card IDs unique across hubs. Clearing shared data can affect both hubs. Selected tabs use studyhub_subj and studyhub_arch_subj separately.
- The cheat-sheet builder accepts ?subj=la or ?subj=calc. Preserve existing subject-specific selections and print layout.

## Practice-page conventions (`content/stem/{calc,la}/*.html`)
- Shared `style.css` + **MathJax 3** (CDN): inline `\( \)`, display `\[ \]`. `psmallmatrix` is NOT built in — define it via `tex.environments` in the page's MathJax config (see `la/jun8_gramschmidt.html`).
- Two templates exist: minified single-line, and multi-line (`jun6_line`, `jun7_flux`). Answers toggle with `toggleAns(btn)` → `.ans-btn` + `.answer`.
- Each page = a `formula-ref` box, a **`★ Connected Problem`** (`.problem.conn-problem`, multi-part `(a)-(d)`, chained), then `Problem 1/2/3`. Some now end with a **`★ Challenge`** capstone modeled on the real past finals.
- **Rules learned from the user:** every page's Connected/Challenge problem should be **unique** (no copy-paste across pages), **on-topic for the page title**, and respect the **learning timeline** (e.g. no eigenvalues on the Jun-7 Cholesky page — eigenvalues are taught ~Jun 11). Show answers with **the teacher's method** when known.

## Key custom systems
- **`hub/stem.html`** — subject tabs; a Google-Calendar-style **day timeline** (period→clock map P1 08:00–09:35 … P6 19:20–21:45 from the weekly-schedule PDF); a **per-card review modal** (✎ pencil button): self-understanding **score 1–10** (5 bands), **difficulty 1–5**, "questions I got wrong", **editable notes**, **mark-done** checkbox, and **time-on-task** (auto: click card → return to hub adds elapsed). Stored in `localStorage` (`studyhub_review`, `studyhub_timing`, …), feeds the **Study Log** + "Export for AI analysis".
- **Cheat-sheet builder** (`content/stem/cheatsheet.html`) — go method-by-method ("can you do this cold?"), mark "need it", and it builds a dense **3-column ≤ 2-page printable** sheet with topic headers + a page-fill gauge. Linked from each subject's Exams & Mocks.
- **Chinese**: `mock.html` = 3 timed papers in Mu Laoshi's format (写拼音 with tone-graded input / 选词填空 / 用指定的词 / 连词成句 / 翻译). `writing.html` uses the Hanzi Writer CDN. `vocab.html` has official + "EXTRA" class vocab with a Source filter.

## Verification
- Check inline scripts and standalone JS with Node's vm.Script. On macOS, JavaScriptCore (jsc) is another option. A syntax check alone cannot validate browser behavior.
- Serve the root locally (python -m http.server 8765 --bind 127.0.0.1 or python3 on macOS). Check links, mobile layout, theme switching and changed interactions. Use a separate browser profile for progress/reset tests. Do not expose local material folders via a public server.
- Always hand-derive AND numerically check the math in any problem you add.

## Digital Construction (Semester 3)
- The original macOS course material path is **outside the repo**. Verify availability on the current machine before use: `~/Documents/Tsinghua/Academic/Semester 3/Spatial Structure and Digital Construction/` (slide deck `Spatial Structure Digital Construction.pdf`; homework in `HW/`). Use `pdftotext -f N -l M -layout` for slide ranges (shear ≈ p.142–146, beam internal forces ≈ p.146–169).
- User prefers **visual** questions (SVG diagrams, pick-the-diagram), difficulty easy → hard, hints one at a time, worked solutions. Follow the course's Chinese sign conventions (Fs 顺正逆负, M 下拉为正, M diagram drawn on the tension side).
- Adding a page = new file in `content/architecture/digital-construction/` + one `<a class="card acc-dc" data-id="dc-…">` in the dc panel of `hub/architecture.html` (+ optional `TODAY_SESSIONS` date). Edit the hub with targeted replacements, not a full rewrite.

## Open / possible follow-ups
- Some practice pages may still use one "reveal-all" button instead of per-question reveals (user wants per-question) — convert on request.
- Remaining duplicated Connected-Problem families could be de-duped: "Gram–Schmidt → least squares" (×4), "char-poly → eigen → diagonalise" (×6), "subspace → basis → rank-nullity" (×4).
