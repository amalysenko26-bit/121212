/**
 * Every sentence a visitor reads — read from the home page's document rather
 * than written here.
 *
 * The strings live in the repository's content so that the studio's admin
 * can edit them: a commit under `jtk/` **is** the published state, and
 * publishing writes it. This module is the adapter between that document and
 * the shape the components already import, which is why the exports below
 * look ordinary — nothing in a component has to know where its text came
 * from.
 *
 * The document is the page whose path is `/`, found by the kit's door
 * (src/lib/site.ts) the way the platform finds it: by the `path` inside the
 * file, never by the file's name. It used to be imported by name —
 * `jtk/content/index.json` — while every other page was found by its path,
 * so a home the platform had written under another name was a page the
 * template could not see (9 November 2026).
 *
 * Three things did not move, because they are not content:
 *   META     — the `<html lang>` value and the title suffix
 *   A11Y     — the skip link
 *   LISTING  — «And 3 more» under an archive, and a paged listing's
 *              «Previous», «Next», «Page 2 of 5»: the scaffold's sentences
 *              around the owner's entries, not the owner's
 *
 * Comments and identifiers stay English. The values are the client's language.
 *
 * ── the document, and the file that ships with this scaffold ────────────────
 *
 * `jtk/pages/index.json` is committed with its blocks and nothing written in
 * them, and that is deliberate: a fresh project must `npm run build` on a
 * laptop the minute `jtk create` finishes, and a page with nothing written
 * draws nothing rather than nothing at all. The first publish from the admin
 * replaces it.
 *
 * `jtk/schema.json` — which blocks a site has, and what the door reads the
 * content by — is written from `src/content/blocks.ts` by `jtk create`, by the
 * dev server whenever that file is saved, and by `npx @jtakeit/astro
 * schema`, which is what to run before a commit.
 */
import { LOCALE } from '../content/blocks';
import { site } from '../lib/site';
import { makeCopy, type Strings } from './make';

/** What is not content, in the site's own language. A second language copies this file (docs/languages.md). */
export const STRINGS: Strings = {
  lang: LOCALE,
  ogLocale: 'ru_RU',
  titleSuffix: ' — _romanovna.beauty_',
  form: {
    required: 'Обязательно',
    privacy: 'Мы используем отправленное только для того, чтобы вам ответить.',
    sending: 'Отправляем…',
    success: 'Спасибо — мы свяжемся с вами.',
    error: 'Не удалось отправить. Попробуйте ещё раз или позвоните нам.',
    invalidName: 'Напишите, пожалуйста, как к вам обращаться.',
    invalidContact: 'Оставьте, пожалуйста, телефон или почту.',
    invalidMessage: 'Напишите, пожалуйста, несколько слов о том, что нужно.',
    demoNote: 'Это предпросмотр — форма пока ничего не отправляет.',
  },
  privacy: {
    title: 'Конфиденциальность',
    intro: 'Эта страница объясняет, что происходит с тем, что вы отправляете через форму на этом сайте. Она написана, чтобы её прочитали, а не чтобы с ней согласились.',
    formTitle: 'Когда вы пишете нам',
    formBody: 'Мы получаем ваше имя, оставленный вами способ связи — телефон, почту или и то и другое — и то, что вы написали. Больше ничего: ни места, ни того, какие страницы вы смотрели, ни того, что опознало бы вас между визитами.',
    whoTitle: 'Кто ещё это видит',
    whoBody: 'Сайт работает на jtakeit: они хранят отправленное и передают его нам. Что именно они с этим делают и сколько хранят — написано здесь:',
    askTitle: 'Спросить нас',
    askBody: 'Напишите или позвоните — скажем, что именно о вас хранится, или удалим.',
    ownTitle: 'О нас',
  },
  listing: {
    more: 'И ещё {n}',
    previous: 'Предыдущая',
    next: 'Следующая',
    pageOf: 'Страница {n} из {total}',
  },
  a11y: { skipToContent: 'Перейти к содержимому' },
};

export const COPY = makeCopy(site.page('/'), STRINGS);
export const { META, HOME, FORM, PRIVACY, LISTING, A11Y, PAGE } = COPY;
