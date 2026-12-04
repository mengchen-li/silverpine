# Silver Pine

A two-period classroom activity about how machines learn (EDUC 5162 final project, Mengchen Li).
Teams of two or three build Field Kit, a model that tells Canada lynx from bobcats, audit it,
improve it, decide how people should use it, and hand in a Field Kit card.

## Addresses

- Student view: the site address.
- Teacher's Class view: the site address + `?teacher=1`
- Presenter mode (jump to any screen with a sample team, including the Class view): the site address + `?demo=1` or `#demo`

When the page is first opened, it joins a ready-made class, PINE, with all four parts open and sample teams on the class board, so anyone can play straight through. To run the real lesson, the teacher presses New class in the Class view and gives teams the new code.

This web version keeps class data in the browser, so a student tab and a teacher tab opened in the
same browser stay in sync. A new class is filled with sample teams so the Class view has something to show.

## Dr. Okafor's journal note (optional, uses Claude)

At the end, a team can ask Dr. Okafor to read its journal. On Vercel this calls `api/sample.js`,
which uses an API key stored on the server. The key is never in the page.

1. Vercel → your project → Settings → Environment Variables.
2. Add `ANTHROPIC_API_KEY` with your key. (Optional: `ANTHROPIC_MODEL`, default `claude-haiku-5-5`.)
3. Deployments → the latest one → Redeploy.

Without a key, everything else works and the game writes a built-in note instead.
Set a monthly spend limit in the Anthropic Console if the site is shared.
