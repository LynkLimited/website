import type { Locale } from '@/i18n/routing';

/**
 * The press page (R96). Daniel: "the press release rather is the one that you mock and leave it
 * to dead links". Each release says only what the site already says. LAUNCH CHECKLIST: these are
 * not issued releases; their links are "#" (RELEASE_HREF). Replace them with real ones, or take
 * them down, before launch.
 */

/** What every language shares: order (newest first) and date. */
export const RELEASES = [
  { id: 'waitlist', date: '2026-12-20' },
  { id: 'circles', date: '2026-12-18' },
  { id: 'kigali', date: '2026-12-15' },
] as const satisfies readonly { id: string; date: string }[];

export type ReleaseId = (typeof RELEASES)[number]['id'];
export const RELEASE_HREF = '#';

export type PressCopy = {
  title: string;
  /** {kit} is the link to the press kit. */
  lead: string;
  kit: string;
  list: string;
  contactTitle: string;
  /** {email} and {phone} are links. */
  contactBody: string;
  kitCta: string;
  releases: Record<ReleaseId, { title: string; summary: string }>;
};

export const press: Record<Locale, PressCopy> = {
  en: {
    title: 'Press',
    lead: 'News and announcements from Lynk. For our logo, colours and story, see the {kit}.',
    kit: 'press kit',
    list: 'Press releases',
    contactTitle: 'Press contact',
    contactBody: 'For interviews, quotes and questions, write to {email} or call {phone}.',
    kitCta: 'Open the press kit',
    releases: {
      waitlist: {
        title: 'Lynk opens its waitlist in Rwanda',
        summary:
          'Rwandans can now save their place for Lynk, one app to save, invest and get tickets, on their own or with their ikimina.',
      },
      circles: {
        title: 'Lynk brings the ikimina to your phone',
        summary:
          "With Lynk circles, friends, family and colleagues will save, invest or plan a trip together, and everyone's money stays in their own name.",
      },
      kigali: {
        title: 'Built in Kigali: meet Lynk',
        summary:
          'Lynk Ltd, registered in Rwanda, is building one app for saving, investing and going out.',
      },
    },
  },
  fr: {
    title: 'Presse',
    lead: 'Les nouvelles et annonces de Lynk. Pour notre logo, nos couleurs et notre histoire, voir le {kit}.',
    kit: 'kit presse',
    list: 'Communiqués de presse',
    contactTitle: 'Contact presse',
    contactBody:
      'Pour une interview, une citation ou une question, écrivez à {email} ou appelez le {phone}.',
    kitCta: 'Ouvrir le kit presse',
    releases: {
      waitlist: {
        title: 'Lynk ouvre sa liste d’attente au Rwanda',
        summary:
          'Les Rwandais peuvent désormais réserver leur place sur Lynk, une seule application pour épargner, investir et obtenir des billets, seuls ou avec leur ikimina.',
      },
      circles: {
        title: 'Lynk met l’ikimina dans votre téléphone',
        summary:
          'Avec les cercles Lynk, amis, famille et collègues pourront épargner, investir ou préparer un voyage ensemble, et l’argent de chacun reste à son nom.',
      },
      kigali: {
        title: 'Conçue à Kigali : voici Lynk',
        summary:
          'Lynk Ltd, immatriculée au Rwanda, construit une seule application pour épargner, investir et sortir.',
      },
    },
  },
  rw: {
    title: 'Itangazamakuru',
    lead: "Amakuru n'amatangazo ya Lynk. Ku kirango cyacu, amabara n'inkuru yacu, reba {kit}.",
    kit: "ibikoresho by'itangazamakuru",
    list: "Amatangazo y'itangazamakuru",
    contactTitle: "Kuvugana n'itangazamakuru",
    contactBody:
      'Ku kiganiro, amagambo yacu cyangwa ikibazo, andika kuri {email} cyangwa uhamagare {phone}.',
    kitCta: "Fungura ibikoresho by'itangazamakuru",
    releases: {
      waitlist: {
        title: "Lynk ifunguye urutonde rw'abategereje mu Rwanda",
        summary:
          "Abanyarwanda ubu bashobora kwiyandikisha kare kuri Lynk, porogaramu imwe yo kuzigama, gushora imari no kubona amatike, ku giti cyabo cyangwa hamwe n'ikimina cyabo.",
      },
      circles: {
        title: 'Lynk izanye ikimina muri telefone yawe',
        summary:
          "Hamwe n'amatsinda ya Lynk, inshuti, umuryango na bagenzi bawe bazashobora kuzigama, gushora imari cyangwa gutegura urugendo hamwe, kandi amafaranga ya buri wese akaguma mu izina rye.",
      },
      kigali: {
        title: 'Yubakiwe i Kigali: menya Lynk',
        summary:
          'Lynk Ltd, ikigo cyanditswe mu Rwanda, irimo kubaka porogaramu imwe yo kuzigama, gushora imari no gusohoka.',
      },
    },
  },
};
