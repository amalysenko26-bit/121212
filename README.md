# _romanovna.beauty_

A site on jtakeit, scaffolded by @jtakeit/astro, on contract 3.

```bash
npm ci            # the lockfile is pinned; npm install would drift it
npm run dev
npm run check
npx @jtakeit/astro schema   # write jtk/schema.json and check it against the build
```

```
src/content/blocks.ts                  what the owner may edit, declared (CONTRACT = 3)
jtk/schema.json                        written from it by npx @jtakeit/astro schema
jtk/pages/<path>.json                  a page, `/` as index.json
jtk/entries/<collection>/<slug>.json   an entry of a collection
jtk/shared.json                        the text on every page: the business's contacts
jtk/modules/<module>.json              a module's settings — the diary's, bookings.json
```

`jtk/site.json` is the platform's, written by its saves: the site's currency is given
once, to `create_site`. Another language is a translation beside each original
(`jtk/pages/index.en.json`), named in `LOCALES`, its words that are not content in
`src/copy/<locale>.ts` (`npx @jtakeit/astro copy <locale>`).

On the platform, in its order (`jtakeit:///guides/start.md`):

1. `create_site`, if the site is not made yet — with the brief's currency; `jtk/site.json` is the platform's
2. `npm ci && npm run dev`, then `open_dev_session` with its address and the `run` command its answer gives — before writing a line; tell the developer the localhost
3. edit `src/content/blocks.ts`, then: `npx @jtakeit/astro schema`
4. `validate_schema` with `jtk/schema.json`, the `jtk/` files and the `site_id` — before the push
5. the code: no GitHub remote in the copy → `push_code` and `media_link`, then `npx @jtakeit/astro push '<url>' --media '<media url>'` — the photographs go into the site's media library first; a GitHub remote → `media_link` and `npx @jtakeit/astro media push '<url>'` before the commit, ask the developer once, then our GitHub App on it (a person installs it) and `attach_repo` — `import_branch` after a later push
6. `commit_and_build` — nothing public; `get_build` until it settles; `preflight` before saying done

What the platform expects of this repository is in `node_modules/@jtakeit/astro/docs/` once
the package is installed, and at https://github.com/jtakeit/jtakeit-kit.
