import type { LegalDocs } from './types';

/**
 * The terms of use for the website and the waitlist (R84). Daniel will supply the final terms;
 * until then these cover what the site does today. The app will carry its own terms. French and
 * Kinyarwanda are translations of the English, for review by a native speaker.
 */
export const terms: LegalDocs = {
  en: {
    title: 'Terms of use',
    summary:
      'These terms cover your use of this website and the Lynk waitlist. Please read them together with our {privacy}.',
    sections: [
      {
        id: 'about',
        heading: 'About these terms',
        body: [
          'This website is run by Lynk, based in Kigali, Rwanda. By using the site or joining the waitlist, you agree to these terms. If you do not agree, please do not use the site.',
          'These terms cover the website and the waitlist only. When the Lynk app launches, it will come with its own terms, which you will be asked to accept before you open an account.',
        ],
      },
      {
        id: 'lynk',
        heading: 'What Lynk is',
        body: [
          'Lynk is a technology company, not a bank. The app we are building will let you save, invest and get tickets, on your own or with the people you trust. Until it launches, this site describes what we are working on: features, timing and availability may change.',
        ],
      },
      {
        id: 'waitlist',
        heading: 'Joining the waitlist',
        body: [
          {
            list: [
              'You must be 18 or over.',
              'Use a Rwandan mobile number (+250) that is yours, or that you are allowed to use.',
              'Join once per number.',
              'Joining is free. It does not open an account or create any obligation for you or for us, and it does not guarantee access to Lynk on a particular date.',
            ],
          },
          'You can leave the waitlist at any time by writing to {email}.',
        ],
      },
      {
        id: 'not-advice',
        heading: 'No financial advice',
        body: [
          'Nothing on this site is financial, investment, tax or legal advice, and nothing on it is an offer to buy or sell any security.',
          'Share prices, price movements and other figures marked “Example” are illustrations only. The value of investments can go down as well as up, and you may get back less than you put in.',
        ],
      },
      {
        id: 'fair-use',
        heading: 'Using the site fairly',
        body: [
          'Please do not:',
          {
            list: [
              'sign up with a number that is not yours, or sign someone else up without their permission;',
              'use automated tools to sign up, copy the site or send it unusual amounts of traffic;',
              'try to break into, disrupt or test the security of the site without our written permission;',
              'use the site in any way that breaks the law.',
            ],
          },
        ],
      },
      {
        id: 'ours',
        heading: 'Our name and content',
        body: [
          'The Lynk name, logo and design, and the text on this site, belong to us. You are welcome to share links to the site, but please do not copy or reuse our brand or content without asking us first.',
          'Other names and logos on the site, such as MTN MoMo, Airtel Money and the companies listed on the Rwanda Stock Exchange, belong to their owners. Showing them does not mean those companies endorse Lynk. Some photos are used under licence from their photographers.',
        ],
      },
      {
        id: 'links',
        heading: 'Links to other sites',
        body: [
          'The site links to other services, such as app stores and social networks. We do not control them, and their own terms and privacy notices apply when you use them.',
        ],
      },
      {
        id: 'as-is',
        heading: 'The site as it is',
        body: [
          'We work to keep the site accurate and available, but we provide it as it is, without a promise that it will always be available or free of errors. We may change or withdraw any part of it at any time.',
        ],
      },
      {
        id: 'responsibility',
        heading: 'Our responsibility',
        body: [
          'As far as Rwandan law allows, we are not responsible for any loss that comes from using the site, from relying on its content, or from the site being unavailable. Nothing in these terms limits a responsibility that the law does not allow us to limit.',
        ],
      },
      {
        id: 'law',
        heading: 'Law and disputes',
        body: [
          'These terms are governed by the laws of the Republic of Rwanda. If a dispute arises, please contact us first so that we can try to resolve it together. If we cannot, the courts of Rwanda will decide it.',
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to these terms',
        body: [
          'We may update these terms as Lynk grows, and we will change the date at the top when we do. If you keep using the site after a change, the updated terms apply.',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact',
        body: [
          'For any question about these terms, write to {email} or call {phone}. Our address is {address}.',
        ],
      },
    ],
  },

  fr: {
    title: 'Conditions d’utilisation',
    summary:
      'Ces conditions encadrent votre utilisation de ce site et de la liste d’attente Lynk. Lisez-les avec notre {privacy}.',
    sections: [
      {
        id: 'about',
        heading: 'À propos de ces conditions',
        body: [
          'Ce site est exploité par Lynk, basé à Kigali, au Rwanda. En utilisant le site ou en rejoignant la liste d’attente, vous acceptez ces conditions. Si vous ne les acceptez pas, merci de ne pas utiliser le site.',
          'Ces conditions concernent uniquement le site et la liste d’attente. L’application Lynk aura ses propres conditions, que vous devrez accepter avant d’ouvrir un compte.',
        ],
      },
      {
        id: 'lynk',
        heading: 'Ce qu’est Lynk',
        body: [
          'Lynk est une entreprise technologique, pas une banque. L’application que nous développons vous permettra d’épargner, d’investir et de réserver vos billets, seul ou avec les personnes en qui vous avez confiance. D’ici son lancement, ce site présente ce sur quoi nous travaillons : les fonctionnalités, le calendrier et la disponibilité peuvent changer.',
        ],
      },
      {
        id: 'waitlist',
        heading: 'Rejoindre la liste d’attente',
        body: [
          {
            list: [
              'Vous devez avoir 18 ans ou plus.',
              'Utilisez un numéro mobile rwandais (+250) qui vous appartient, ou que vous êtes autorisé à utiliser.',
              'Inscrivez chaque numéro une seule fois.',
              'L’inscription est gratuite. Elle n’ouvre aucun compte, ne crée aucune obligation pour vous ni pour nous, et ne garantit pas l’accès à Lynk à une date précise.',
            ],
          },
          'Vous pouvez quitter la liste d’attente à tout moment en écrivant à {email}.',
        ],
      },
      {
        id: 'not-advice',
        heading: 'Aucun conseil financier',
        body: [
          'Rien sur ce site ne constitue un conseil financier, d’investissement, fiscal ou juridique, ni une offre d’achat ou de vente d’un titre.',
          'Les cours, leurs variations et les autres chiffres marqués « Exemple » ne sont que des illustrations. La valeur des investissements peut baisser comme monter, et vous pourriez récupérer moins que ce que vous avez investi.',
        ],
      },
      {
        id: 'fair-use',
        heading: 'Utiliser le site loyalement',
        body: [
          'Merci de ne pas :',
          {
            list: [
              'vous inscrire avec un numéro qui n’est pas le vôtre, ni inscrire quelqu’un sans son accord ;',
              'utiliser des outils automatisés pour vous inscrire, copier le site ou lui envoyer un trafic inhabituel ;',
              'tenter de pénétrer, de perturber ou de tester la sécurité du site sans notre autorisation écrite ;',
              'utiliser le site d’une manière contraire à la loi.',
            ],
          },
        ],
      },
      {
        id: 'ours',
        heading: 'Notre nom et nos contenus',
        body: [
          'Le nom Lynk, son logo et son design, ainsi que les textes de ce site, nous appartiennent. Vous pouvez partager des liens vers le site, mais merci de ne pas copier ni réutiliser notre marque ou nos contenus sans nous le demander.',
          'Les autres noms et logos présents sur le site, comme MTN MoMo, Airtel Money et les sociétés cotées à la Bourse du Rwanda (Rwanda Stock Exchange), appartiennent à leurs propriétaires. Leur présence ne signifie pas que ces sociétés recommandent Lynk. Certaines photos sont utilisées sous licence de leurs auteurs.',
        ],
      },
      {
        id: 'links',
        heading: 'Liens vers d’autres sites',
        body: [
          'Le site renvoie vers d’autres services, comme les boutiques d’applications et les réseaux sociaux. Nous ne les contrôlons pas, et leurs propres conditions et avis de confidentialité s’appliquent lorsque vous les utilisez.',
        ],
      },
      {
        id: 'as-is',
        heading: 'Le site en l’état',
        body: [
          'Nous veillons à ce que le site soit exact et disponible, mais nous le fournissons en l’état, sans garantie qu’il soit toujours accessible ou exempt d’erreurs. Nous pouvons modifier ou retirer toute partie du site à tout moment.',
        ],
      },
      {
        id: 'responsibility',
        heading: 'Notre responsabilité',
        body: [
          'Dans la mesure permise par le droit rwandais, nous ne sommes pas responsables des pertes liées à l’utilisation du site, à la confiance accordée à son contenu ou à son indisponibilité. Rien dans ces conditions ne limite une responsabilité que la loi ne nous permet pas de limiter.',
        ],
      },
      {
        id: 'law',
        heading: 'Droit applicable et litiges',
        body: [
          'Ces conditions sont régies par le droit de la République du Rwanda. En cas de litige, contactez-nous d’abord afin que nous cherchions ensemble une solution. À défaut, les tribunaux du Rwanda seront compétents.',
        ],
      },
      {
        id: 'changes',
        heading: 'Modifications de ces conditions',
        body: [
          'Nous pouvons mettre à jour ces conditions à mesure que Lynk évolue, et nous changerons alors la date indiquée en haut. Si vous continuez à utiliser le site après une modification, les conditions mises à jour s’appliquent.',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact',
        body: [
          'Pour toute question sur ces conditions, écrivez-nous à {email} ou appelez le {phone}. Notre adresse : {address}.',
        ],
      },
    ],
  },

  rw: {
    title: 'Amabwiriza yo gukoresha',
    summary:
      "Aya mabwiriza agenga uko ukoresha uru rubuga n'urutonde rw'abategereje Lynk. Uyasome hamwe n'{privacy}.",
    sections: [
      {
        id: 'about',
        heading: 'Ibyerekeye aya mabwiriza',
        body: [
          'Uru rubuga rucungwa na Lynk, ikorera i Kigali mu Rwanda. Iyo ukoresheje urubuga cyangwa wiyandikishije ku rutonde, uba wemeye aya mabwiriza. Niba utayemera, turagusaba kudakoresha urubuga.',
          "Aya mabwiriza areba urubuga n'urutonde rw'abategereje gusa. Porogaramu ya Lynk nitangira, izagira amabwiriza yayo bwite, uzasabwa kwemera mbere yo gufungura konti.",
        ],
      },
      {
        id: 'lynk',
        heading: 'Lynk ni iki',
        body: [
          "Lynk ni ikigo cy'ikoranabuhanga, si banki. Porogaramu turimo gukora izagufasha kuzigama, gushora imari no kubona amatike, wenyine cyangwa n'abantu wizeye. Kugeza itangiye, uru rubuga rugaragaza ibyo turimo gukora: serivisi, igihe n'uburyo bizabonekamo bishobora guhinduka.",
        ],
      },
      {
        id: 'waitlist',
        heading: 'Kwiyandikisha ku rutonde',
        body: [
          {
            list: [
              'Ugomba kuba ufite imyaka 18 kuzamura.',
              'Koresha nimero ya telefoni yo mu Rwanda (+250) ari iyawe, cyangwa wemerewe gukoresha.',
              'Andikisha buri nimero rimwe gusa.',
              'Kwiyandikisha ni ubuntu. Ntibifungura konti, nta nshingano bigutera cyangwa bidutera, kandi ntibyemeza ko uzabona Lynk ku itariki runaka.',
            ],
          },
          'Ushobora kuva ku rutonde igihe icyo ari cyo cyose wandikira {email}.',
        ],
      },
      {
        id: 'not-advice',
        heading: "Si inama y'imari",
        body: [
          "Nta na kimwe kuri uru rubuga ari inama y'imari, y'ishoramari, y'imisoro cyangwa y'amategeko, kandi nta na kimwe ari icyifuzo cyo kugura cyangwa kugurisha impapuro z'agaciro.",
          "Ibiciro by'imigabane, uko bihinduka n'indi mibare yanditseho “Urugero” ni ingero gusa. Agaciro k'ishoramari gashobora kugabanuka cyangwa kwiyongera, kandi ushobora kubona make ugereranyije n'ayo washoye.",
        ],
      },
      {
        id: 'fair-use',
        heading: 'Gukoresha urubuga neza',
        body: [
          'Turagusaba kutazigera:',
          {
            list: [
              'wiyandikisha ukoresheje nimero itari iyawe, cyangwa wandikisha undi muntu atabyemeye;',
              'ukoresha porogaramu zikora ubwazo mu kwiyandikisha, mu gukoporora urubuga cyangwa mu kururemerera;',
              'ugerageza kwinjira mu rubuga, kuruhungabanya cyangwa kugerageza umutekano warwo nta ruhushya rwanditse tuguhaye;',
              "ukoresha urubuga mu buryo bunyuranyije n'amategeko.",
            ],
          },
        ],
      },
      {
        id: 'ours',
        heading: "Izina ryacu n'ibiri ku rubuga",
        body: [
          "Izina Lynk, ikirango cyayo, imiterere y'urubuga n'inyandiko ziriho ni ibyacu. Ushobora gusangiza abandi umurongo w'urubuga, ariko turagusaba kudakoporora cyangwa gukoresha ikirango cyacu cyangwa ibiri ku rubuga utabanje kutubaza.",
          "Andi mazina n'ibirango bigaragara ku rubuga, nka MTN MoMo, Airtel Money n'ibigo biri ku Isoko ry'Imari n'Imigabane ry'u Rwanda, ni iby'ababifite. Kubigaragaza ntibisobanura ko ibyo bigo bishyigikiye Lynk. Amafoto amwe akoreshwa ku ruhushya rw'abayafashe.",
        ],
      },
      {
        id: 'links',
        heading: 'Imbuga zindi',
        body: [
          "Urubuga rufite imiyoboro ijya ku zindi serivisi, nk'amasoko ya porogaramu n'imbuga nkoranyambaga. Ntituzigenzura, kandi amabwiriza yazo n'amatangazo yazo y'ibanga ni byo bikurikizwa iyo uzikoresha.",
        ],
      },
      {
        id: 'as-is',
        heading: 'Urubuga uko ruri',
        body: [
          'Duharanira ko urubuga rugira amakuru nyayo kandi rukaboneka, ariko turutanga uko ruri, nta cyizere ko ruzahora ruboneka cyangwa ko nta makosa ruzagira. Dushobora guhindura cyangwa gukuraho igice icyo ari cyo cyose cyarwo igihe icyo ari cyo cyose.',
        ],
      },
      {
        id: 'responsibility',
        heading: 'Inshingano zacu',
        body: [
          "Mu rugero amategeko y'u Rwanda yemera, ntitwishingira igihombo cyaturuka ku gukoresha urubuga, ku kwizera ibirurimo, cyangwa ku kuba rutaboneka. Nta na kimwe muri aya mabwiriza kigabanya inshingano amategeko atatwemerera kugabanya.",
        ],
      },
      {
        id: 'law',
        heading: "Amategeko n'impaka",
        body: [
          "Aya mabwiriza agengwa n'amategeko ya Repubulika y'u Rwanda. Habaye impaka, banza utwandikire kugira ngo dushakire hamwe igisubizo. Bitabaye ibyo, inkiko zo mu Rwanda ni zo zizabifataho icyemezo.",
        ],
      },
      {
        id: 'changes',
        heading: 'Impinduka kuri aya mabwiriza',
        body: [
          "Dushobora kuvugurura aya mabwiriza uko Lynk igenda ikura, kandi icyo gihe tuzahindura itariki iri hejuru. Nukomeza gukoresha urubuga nyuma y'impinduka, amabwiriza mashya ni yo azakurikizwa.",
        ],
      },
      {
        id: 'contact',
        heading: 'Twandikire',
        body: [
          'Ufite ikibazo kuri aya mabwiriza? Twandikire kuri {email} cyangwa uduhamagare kuri {phone}. Aderesi yacu ni {address}.',
        ],
      },
    ],
  },
};
