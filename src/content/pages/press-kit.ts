import type { Locale } from '@/i18n/routing';

/**
 * The press kit (R96). Daniel: "press kit would be like our assets, right? Kind of showing like
 * our logo and all of that, explaining that it's a smile". Real files: the mark and app icon as
 * SVG (src/app/icon.svg's geometry), the full logo as transparent PNGs rendered in the site's own
 * type. Colours are the site's tokens (tokens.css), checked by tests/unit/pages-content.test.ts.
 */

export type FileId = 'logo' | 'logoWhite' | 'mark' | 'markWhite' | 'icon';
type FileInfo = {
  id: FileId;
  href: string;
  format: 'PNG' | 'SVG';
  width: number;
  height: number;
  /** Shown on dark behind its preview: the white files. */
  dark: boolean;
};

export const FILES = [
  { id: 'logo', href: '/press/lynk-logo.png', format: 'PNG', width: 999, height: 400, dark: false },
  {
    id: 'logoWhite',
    href: '/press/lynk-logo-white.png',
    format: 'PNG',
    width: 999,
    height: 400,
    dark: true,
  },
  { id: 'mark', href: '/press/lynk-mark.svg', format: 'SVG', width: 385, height: 380, dark: false },
  {
    id: 'markWhite',
    href: '/press/lynk-mark-white.svg',
    format: 'SVG',
    width: 385,
    height: 380,
    dark: true,
  },
  {
    id: 'icon',
    href: '/press/lynk-app-icon.svg',
    format: 'SVG',
    width: 512,
    height: 512,
    dark: false,
  },
] as const satisfies readonly FileInfo[];

export type ColourId = 'green' | 'deep' | 'forest' | 'mint' | 'ink';
/** Each colour as tokens.css paints it. `chip` is the class that paints it here. */
export const COLOURS = [
  {
    id: 'green',
    token: 'green-500',
    chip: 'bg-green-500',
    hex: '#14B876',
    hsl: 'hsl(156 80% 40%)',
  },
  { id: 'deep', token: 'green-950', chip: 'bg-green-950', hex: '#09251A', hsl: 'hsl(156 60% 9%)' },
  {
    id: 'forest',
    token: 'green-900',
    chip: 'bg-green-900',
    hex: '#0E3F2B',
    hsl: 'hsl(156 64% 15%)',
  },
  { id: 'mint', token: 'green-50', chip: 'bg-green-50', hex: '#EEFCF6', hsl: 'hsl(156 70% 96%)' },
  { id: 'ink', token: 'ink', chip: 'bg-ink', hex: '#0D1613', hsl: 'hsl(160 25% 7%)' },
] as const satisfies readonly {
  id: ColourId;
  token: string;
  chip: string;
  hex: string;
  hsl: string;
}[];

export type PressKitCopy = {
  title: string;
  lead: string;
  about: { title: string; body: string[] };
  logo: {
    title: string;
    storyTitle: string;
    story: string[];
    onLight: string;
    onDark: string;
    smile: string;
  };
  downloads: { title: string; files: Record<FileId, string> };
  colours: { title: string; names: Record<ColourId, string> };
  usage: { title: string; items: string[] };
  /** {email}, {phone} and {press} are links. */
  contact: { title: string; body: string; press: string };
};

export const pressKit: Record<Locale, PressKitCopy> = {
  en: {
    title: 'Press kit',
    lead: 'Everything you need to write about Lynk: who we are, our logo, our colours and who to ask.',
    about: {
      title: 'About Lynk',
      body: [
        'Lynk is one app, coming soon, to save, invest and get tickets in Rwanda, on your own or with your ikimina. Grow your savings, own Rwandan shares and bonds with small amounts, and pay for the concerts and events you love.',
        'Lynk is built in Kigali by Lynk Ltd, registered in Rwanda.',
      ],
    },
    logo: {
      title: 'Our logo',
      storyTitle: 'A link that smiles',
      story: [
        'The Lynk mark is an L between two dots: one point linked to another. That is what Lynk does for your money, your plans and the people you save with.',
        'Tilt your head to the right and look again: it smiles back.',
      ],
      onLight: 'On light backgrounds',
      onDark: 'On dark backgrounds and photos',
      smile: 'Tilted, the mark smiles',
    },
    downloads: {
      title: 'Download',
      files: {
        logo: 'Logo, for light backgrounds',
        logoWhite: 'Logo, for dark backgrounds',
        mark: 'Mark',
        markWhite: 'Mark, white',
        icon: 'App icon',
      },
    },
    colours: {
      title: 'Our colours',
      names: {
        green: 'Lynk green',
        deep: 'Deep green',
        forest: 'Forest green',
        mint: 'Mint',
        ink: 'Ink',
      },
    },
    usage: {
      title: 'Using the logo',
      items: [
        'Give it room: keep clear space around the logo at least as wide as one of its dots.',
        'Use the green and ink logo on light backgrounds, and the white one on dark backgrounds and photos.',
        "Don't stretch, recolour or redraw it, and don't add shadows or other effects.",
      ],
    },
    contact: {
      title: 'Press contact',
      body: 'For interviews, quotes and questions, write to {email} or call {phone}. News and announcements are on our {press} page.',
      press: 'press',
    },
  },
  fr: {
    title: 'Kit presse',
    lead: 'Tout ce qu’il faut pour écrire sur Lynk : qui nous sommes, notre logo, nos couleurs et qui contacter.',
    about: {
      title: 'À propos de Lynk',
      body: [
        'Lynk est une application, bientôt disponible, pour épargner, investir et obtenir des billets au Rwanda, seul ou avec votre ikimina. Faites grandir votre épargne, devenez propriétaire d’actions et d’obligations rwandaises avec de petits montants, et payez les concerts et événements que vous aimez.',
        'Lynk est conçue à Kigali par Lynk Ltd, immatriculée au Rwanda.',
      ],
    },
    logo: {
      title: 'Notre logo',
      storyTitle: 'Un lien qui sourit',
      story: [
        'Le symbole Lynk est un L entre deux points : un point relié à un autre. C’est ce que fait Lynk pour votre argent, vos projets et les personnes avec qui vous épargnez.',
        'Penchez la tête vers la droite et regardez encore : il vous sourit.',
      ],
      onLight: 'Sur fond clair',
      onDark: 'Sur fond sombre et sur photo',
      smile: 'Incliné, le symbole sourit',
    },
    downloads: {
      title: 'Télécharger',
      files: {
        logo: 'Logo, pour fond clair',
        logoWhite: 'Logo, pour fond sombre',
        mark: 'Symbole',
        markWhite: 'Symbole, blanc',
        icon: 'Icône de l’application',
      },
    },
    colours: {
      title: 'Nos couleurs',
      names: {
        green: 'Vert Lynk',
        deep: 'Vert profond',
        forest: 'Vert forêt',
        mint: 'Menthe',
        ink: 'Encre',
      },
    },
    usage: {
      title: 'Utiliser le logo',
      items: [
        'Laissez-lui de l’espace : autour du logo, gardez une marge au moins aussi large qu’un de ses points.',
        'Utilisez le logo vert et encre sur fond clair, et le logo blanc sur fond sombre et sur photo.',
        'Ne l’étirez pas, ne changez pas ses couleurs, ne le redessinez pas, et n’ajoutez ni ombre ni autre effet.',
      ],
    },
    contact: {
      title: 'Contact presse',
      body: 'Pour une interview, une citation ou une question, écrivez à {email} ou appelez le {phone}. Nos nouvelles et annonces sont sur la page {press}.',
      press: 'Presse',
    },
  },
  rw: {
    title: "Ibikoresho by'itangazamakuru",
    lead: "Ibyo ukeneye byose kugira ngo wandike kuri Lynk: abo turi bo, ikirango cyacu, amabara yacu n'uwo wabaza.",
    about: {
      title: 'Ibyerekeye Lynk',
      body: [
        "Lynk ni porogaramu imwe, igiye kuza vuba, yo kuzigama, gushora imari no kubona amatike mu Rwanda, ku giti cyawe cyangwa hamwe n'ikimina cyawe. Ongera ubwizigame bwawe, gura imigabane n’impapuro mpeshamwenda zo mu Rwanda ku mafaranga make, kandi wishyure ibitaramo n’ibirori ukunda.",
        'Lynk yubakwa i Kigali na Lynk Ltd, ikigo cyanditswe mu Rwanda.',
      ],
    },
    logo: {
      title: 'Ikirango cyacu',
      storyTitle: 'Ihuriro rimwenyura',
      story: [
        "Ikimenyetso cya Lynk ni L iri hagati y'utudomo tubiri: akadomo kamwe gahujwe n'akandi. Ibyo ni byo Lynk ikora ku mafaranga yawe, imigambi yawe n'abo muzigamana.",
        'Unamisha umutwe gato iburyo wongere urebe: kirakumwenyurira.',
      ],
      onLight: 'Ku mabara yerurutse',
      onDark: 'Ku mabara yijimye no ku mafoto',
      smile: 'Gihengamye, ikimenyetso kiramwenyura',
    },
    downloads: {
      title: 'Kuramo',
      files: {
        logo: 'Ikirango, ku mabara yerurutse',
        logoWhite: 'Ikirango, ku mabara yijimye',
        mark: 'Ikimenyetso',
        markWhite: 'Ikimenyetso, cyera',
        icon: 'Agashushondanga ka porogaramu',
      },
    },
    colours: {
      title: 'Amabara yacu',
      names: {
        green: 'Icyatsi cya Lynk',
        deep: 'Icyatsi cyijimye',
        forest: "Icyatsi cy'ishyamba",
        mint: 'Icyatsi cyoroshye',
        ink: 'Umukara',
      },
    },
    usage: {
      title: 'Gukoresha ikirango',
      items: [
        "Gisigire umwanya: siga umwanya w'ubusa ukikije ikirango, nibura ungana n'akadomo kacyo kamwe.",
        "Koresha ikirango cy'icyatsi n'umukara ku mabara yerurutse, n'icyera ku mabara yijimye no ku mafoto.",
        'Ntukirambure, ntugihindure amabara cyangwa ngo ukisubiremo, kandi ntukongereho igicucu cyangwa ibindi.',
      ],
    },
    contact: {
      title: "Kuvugana n'itangazamakuru",
      body: "Ku kiganiro, amagambo yacu cyangwa ikibazo, andika kuri {email} cyangwa uhamagare {phone}. Amakuru n'amatangazo yacu biri ku rupapuro rwa {press}.",
      press: 'Itangazamakuru',
    },
  },
};
