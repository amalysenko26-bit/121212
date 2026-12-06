/**
 * The page's sections: block type → the component that draws it.
 *
 * `Blocks.astro` draws a block through its section where this map has one,
 * and as the template's plain band where it has none (src/lib/sections.ts).
 * `jtk add <section>` adds a line here and its import; `jtk remove <section>`
 * takes them out and deletes the file where it is still the scaffold's — one
 * you changed is left, and named. Write your own the same way: a component
 * that takes `{ block, page, locale, first, contact }` and annotates every
 * value through the door (`{...block.at('title')}`).
 *
 * Components only, never values: this is read once a process, and the page a
 * draft is drawn from is a request's (docs/live.md).
 */
import Hero from './Hero.astro';
import Values from './Values.astro';
import ServicesList from './ServicesList.astro';
import Intro from './Intro.astro';
import GallerySection from './GallerySection.astro';
import TeamList from './TeamList.astro';
import Testimonials from './Testimonials.astro';
import Questions from './Questions.astro';
import Contact from './Contact.astro';
export const SECTIONS: Record<string, unknown> = {
  hero: Hero,
  values: Values,
  services_list: ServicesList,
  services_all: ServicesList,
  intro: Intro,
  gallery: GallerySection,
  team_list: TeamList,
  testimonials: Testimonials,
  questions: Questions,
  cta_banner: Contact,
};
