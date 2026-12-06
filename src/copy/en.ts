/** What is not content, in English: the form's messages, the privacy page, a listing's pager. */
import { site } from '../lib/site';
import { makeCopy, type Strings } from './make';

export const STRINGS: Strings = {
  lang: 'en',
  ogLocale: 'en_US',
  titleSuffix: ' — _romanovna.beauty_',
  form: {
    required: "Required",
    privacy: "We use what you send only to reply to you.",
    sending: "Sending…",
    success: "Thank you — we will be in touch.",
    error: "Could not send. Please try again or call us.",
    invalidName: "Please tell us how to address you.",
    invalidContact: "Please leave a phone number or an email.",
    invalidMessage: "Please write a few words about what you need.",
    demoNote: "This is a preview — the form does not send anything yet.",
  },
  privacy: {
    title: "Privacy",
    intro: "This page explains what happens to what you send through the form on this site. It is written to be read, not agreed to.",
    formTitle: "When you write to us",
    formBody: "We receive your name, the way to reach you that you leave — a phone, an email or both — and what you wrote. Nothing else: not your location, not which pages you looked at, nothing that would recognise you between visits.",
    whoTitle: "Who else sees it",
    whoBody: "The site runs on jtakeit: they store what is sent and pass it to us. What exactly they do with it and how long they keep it is written here:",
    askTitle: "Ask us",
    askBody: "Write or call — we will tell you what we hold about you, or delete it.",
    ownTitle: "About us",
  },
  listing: {
    more: "And {n} more",
    previous: "Previous",
    next: "Next",
    pageOf: "Page {n} of {total}",
  },
  a11y: { skipToContent: "Skip to content" },
};

export const COPY = makeCopy(site.page('/', 'en'), STRINGS);
