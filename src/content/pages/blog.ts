import type { ImageName } from '@/content/images';
import type { Locale } from '@/i18n/routing';

/**
 * The blog (R96). Daniel: "Add a blog page". Plain, useful posts about saving, investing and going
 * out. The posts themselves (R97, "yes, write the four blog posts") are in ./posts, each at
 * /<locale>/blog/<id>/.
 */

export type Topic = 'circles' | 'investing' | 'saving' | 'tickets';

/** What every language shares: order (newest first), date, topic and photo. */
export const POSTS = [
  { id: 'ikimina', date: '2026-12-18', topic: 'circles', image: 'circles-table' },
  { id: 'shares-bonds', date: '2026-12-15', topic: 'investing', image: 'invest-office' },
  { id: 'weekly-saving', date: '2026-12-10', topic: 'saving', image: 'save-phone' },
  { id: 'split-tickets', date: '2026-12-04', topic: 'tickets', image: 'goout-concert' },
] as const satisfies readonly { id: string; date: string; topic: Topic; image: ImageName }[];

export type PostId = (typeof POSTS)[number]['id'];
export const postHref = (locale: Locale, id: PostId) => `/${locale}/blog/${id}/`;

export type BlogCopy = {
  title: string;
  lead: string;
  list: string;
  topics: Record<Topic, string>;
  posts: Record<PostId, { title: string; summary: string }>;
  /** On a post's own page. {n} is the minutes it takes to read. */
  post: { back: string; readingTime: string; more: string };
};

export const blog: Record<Locale, BlogCopy> = {
  en: {
    title: 'Blog',
    lead: 'Plain talk about saving, investing and going out in Rwanda.',
    list: 'Posts',
    post: { back: 'All posts', readingTime: '{n} min read', more: 'More from the blog' },
    topics: { circles: 'Circles', investing: 'Investing', saving: 'Saving', tickets: 'Tickets' },
    posts: {
      ikimina: {
        title: 'What is an ikimina, and why put it on your phone?',
        summary:
          'The savings group Rwandans have trusted for generations, and what changes when it moves from a notebook to an app.',
      },
      'shares-bonds': {
        title: 'Shares and bonds on the Rwanda Stock Exchange, in plain words',
        summary:
          'What you own when you buy a share or a bond, and how small amounts can add up over time.',
      },
      'weekly-saving': {
        title: 'Saving a little every week: a simple plan that sticks',
        summary: 'Why small, regular amounts are easier to keep up than waiting for a big month.',
      },
      'split-tickets': {
        title: 'Splitting a concert ticket without the awkward chase',
        summary: 'How to plan a night out with friends so nobody is left owing anyone.',
      },
    },
  },
  fr: {
    title: 'Blog',
    lead: 'Parlons simplement d’épargne, d’investissement et de sorties au Rwanda.',
    list: 'Articles',
    post: {
      back: 'Tous les articles',
      readingTime: '{n}\u00a0min de lecture',
      more: 'À lire aussi',
    },
    topics: {
      circles: 'Cercles',
      investing: 'Investissement',
      saving: 'Épargne',
      tickets: 'Billets',
    },
    posts: {
      ikimina: {
        title: 'Qu’est-ce qu’un ikimina, et pourquoi le mettre sur votre téléphone ?',
        summary:
          'Le groupe d’épargne auquel les Rwandais font confiance depuis des générations, et ce qui change quand il passe du cahier à l’application.',
      },
      'shares-bonds': {
        title: 'Actions et obligations à la Bourse du Rwanda, en termes simples',
        summary:
          'Ce que vous possédez quand vous achetez une action ou une obligation, et comment de petits montants peuvent s’additionner avec le temps.',
      },
      'weekly-saving': {
        title: 'Épargner un peu chaque semaine : un plan simple qu’on tient',
        summary:
          'Pourquoi de petits montants réguliers sont plus faciles à tenir que d’attendre un gros mois.',
      },
      'split-tickets': {
        title: 'Partager un billet de concert sans courir après les autres',
        summary: 'Comment organiser une sortie entre amis pour que personne ne reste en dette.',
      },
    },
  },
  rw: {
    title: 'Inyandiko',
    lead: 'Ibiganiro byoroshye ku kuzigama, gushora imari no gusohoka mu Rwanda.',
    list: 'Inyandiko',
    post: { back: 'Inyandiko zose', readingTime: 'Iminota {n} yo gusoma', more: 'Izindi nyandiko' },
    topics: {
      circles: 'Amatsinda',
      investing: 'Gushora imari',
      saving: 'Kuzigama',
      tickets: 'Amatike',
    },
    posts: {
      ikimina: {
        title: 'Ikimina ni iki, kandi kuki wakijyana muri telefone yawe?',
        summary:
          "Itsinda ryo kuzigama Abanyarwanda bamaze ibisekuruza byinshi bizera, n'icyo bihindura iyo rivuye mu ikayi rikajya muri porogaramu.",
      },
      'shares-bonds': {
        title:
          "Imigabane n’impapuro mpeshamwenda ku Isoko ry'Imari n'Imigabane ry'u Rwanda, mu magambo yoroshye",
        summary:
          "Icyo uba utunze iyo uguze umugabane cyangwa urupapuro mpeshamwenda, n'uko amafaranga make ashobora kwiyongera uko igihe gihita.",
      },
      'weekly-saving': {
        title: 'Kuzigama make buri cyumweru: gahunda yoroshye ushobora gukomeza',
        summary:
          'Impamvu amafaranga make azigamwa buri gihe yoroshye gukomeza kuruta gutegereza ukwezi kwinjiza menshi.',
      },
      'split-tickets': {
        title: "Kugabana itike y'igitaramo nta wirukankana abandi",
        summary:
          "Uko wategura gusohoka n'inshuti ku buryo nta n'umwe usigara afitiye undi umwenda.",
      },
    },
  },
};
