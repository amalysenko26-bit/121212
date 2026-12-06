# jtk/

What this site is made of and what it says, as files (contract 3).

| | |
| --- | --- |
| `schema.json` | **you write this**, with `jtk schema`: the blocks, the collections, the modules and the languages this site has. The panel draws its forms from it. |
| `pages/<path>.json` | a page: its `id`, `path`, `name`, `seo` and `blocks`. `index.json` is the home page. |
| `entries/<collection>/<slug>.json` | an entry of a collection — a post, a service, a master: its `id`, `slug` and `visible`, its own values in `fields`, its body in `blocks`. Where it is reached is its collection's route. |
| `shared.json` | the text on every page — the contacts, a footer note — as blocks of the types the schema lists in `shared`. |
| `modules/<module>.json` | a module's settings, `{v, settings}` — `bookings.json` holds when the business is open and how long a slot is. The shape is the module's; the values are the owner's. |
| `site.json` | the platform's file to the site: its id, its slug, where its pictures are and its currency. Written on every save. An import reads back only `currency`, and takes it only while the site has none: once a site has its currency, a person changes it in the panel, and an import that brings a new one — neither the site's nor the one the last save wrote here — is refused. |

The panel saves what the owner changes into these files, one commit a save.
Editing `pages/` and `entries/` by hand is legitimate — a commit here
is imported back as the saved version. Every page and entry carries an `id`
and every block, row and picture a `_key`: `jtk schema` (`jtkit schema` on
another generator) mints the ones a file lacks. A file deleted here is
deleted from the site.
