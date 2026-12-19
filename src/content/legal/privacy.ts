import type { LegalDocs } from './types';

/**
 * The privacy notice (R84). It says what the site really does: the waitlist form sends the
 * number, the consent, the page language and which form was used (src/lib/waitlist/submit.ts);
 * page counts are cookieless and can never carry a phone number (src/lib/analytics.ts); nothing
 * is kept in the browser. French and Kinyarwanda are translations of the English, for review by
 * a native speaker. French spaces before : ; ? ! and inside « » are no-break ( ).
 */
export const privacy: LegalDocs = {
  en: {
    title: 'Privacy notice',
    summary:
      'This notice explains what Lynk collects when you visit this website or join the waitlist, why we collect it, and the choices you have. It is short because we collect very little.',
    sections: [
      {
        id: 'who-we-are',
        heading: 'Who we are',
        body: [
          'Lynk (“we”, “us”) is building an app to save, invest and get tickets, on your own or with the people you trust. We are based in Kigali, Rwanda, and we are responsible for the personal data described in this notice.',
          'You can reach us at {email}, on {phone}, or at {address}.',
        ],
      },
      {
        id: 'what-we-collect',
        heading: 'What we collect',
        body: [
          'When you join the waitlist, we collect:',
          {
            list: [
              'your mobile number;',
              "your agreement to receive texts about Lynk's launch, and the time you gave it;",
              'the language you were reading the site in, and which sign-up form you used.',
            ],
          },
          'When you visit the site, we count visits and a few actions, such as joining the waitlist or changing language, without cookies and without identifying you. These counts never include your phone number. Like every website, our hosting provider also records technical details of each request, such as your IP address and browser, to keep the site running and secure.',
          'We do not ask for your name, your email address or any financial information.',
        ],
      },
      {
        id: 'why',
        heading: 'Why we collect it',
        body: [
          'We use your number only to:',
          {
            list: [
              'text you when Lynk launches, and with important news about the launch;',
              'make sure each number joins only once;',
              'understand, in total, how many people are waiting and in which language.',
            ],
          },
          'We rely on your consent, which you give by ticking the box when you join. You can withdraw it at any time, as explained below.',
          'We will not use your number for advertising, and we will never sell it.',
        ],
      },
      {
        id: 'where',
        heading: 'Where it is stored',
        body: [
          'Your sign-up details are stored in Rwanda, as Rwandan law requires. They reach us over an encrypted connection, and only the people at Lynk who need them can see them.',
        ],
      },
      {
        id: 'sharing',
        heading: 'Who we share it with',
        body: [
          'We share your number only with the service that sends our text messages, and only so that it can send them. That provider may not use your number for anything else.',
          'We may also disclose information when the law requires it, for example to answer a valid request from a Rwandan authority.',
        ],
      },
      {
        id: 'kept',
        heading: 'How long we keep it',
        body: [
          'We keep your sign-up details until we have told you about the launch, and for no longer than 12 months after Lynk launches. Then we delete them. If you open a Lynk account before then, the privacy notice of the app applies from that point.',
          'If you ask us to remove your number, we delete it promptly and confirm when it is done.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your rights',
        body: [
          "Under Rwanda's law on the protection of personal data and privacy (Law No. 058/2021), you can:",
          {
            list: [
              'ask for a copy of the personal data we hold about you;',
              'ask us to correct it;',
              'ask us to delete it, and to stop texting you;',
              'object to how we use it, or ask us to limit it;',
              'ask for your data in a form you can take elsewhere.',
            ],
          },
          'To use any of these rights, email us at {email} from any address and tell us the number you signed up with. We may text that number to confirm that the request comes from you.',
          "If you are unhappy with how we handle your data, you can complain to the National Cyber Security Authority (NCSA), Rwanda's data protection authority.",
        ],
      },
      {
        id: 'age',
        heading: 'Age',
        body: [
          'The waitlist is for people aged 18 and over. If you believe someone younger has joined, write to us and we will remove their number.',
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to this notice',
        body: [
          'If we change how we use your data, we will update this notice and the date at the top. If a change matters, we will tell you by text before it applies.',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact',
        body: [
          'For any question about this notice or your data, write to {email} or call {phone}. See also our {terms}.',
        ],
      },
    ],
  },

  fr: {
    title: 'Avis de confidentialité',
    summary:
      'Cet avis explique ce que Lynk collecte lorsque vous visitez ce site ou rejoignez la liste d’attente, pourquoi nous le collectons, et les choix dont vous disposez. Il est court, car nous collectons très peu.',
    sections: [
      {
        id: 'who-we-are',
        heading: 'Qui nous sommes',
        body: [
          'Lynk (« nous ») développe une application pour épargner, investir et réserver vos billets, seul ou avec les personnes en qui vous avez confiance. Nous sommes basés à Kigali, au Rwanda, et nous sommes responsables des données personnelles décrites dans cet avis.',
          'Vous pouvez nous joindre à {email}, au {phone}, ou à l’adresse {address}.',
        ],
      },
      {
        id: 'what-we-collect',
        heading: 'Ce que nous collectons',
        body: [
          'Lorsque vous rejoignez la liste d’attente, nous collectons :',
          {
            list: [
              'votre numéro de téléphone mobile ;',
              'votre accord pour recevoir des SMS sur le lancement de Lynk, et l’heure à laquelle vous l’avez donné ;',
              'la langue dans laquelle vous lisiez le site, et le formulaire d’inscription utilisé.',
            ],
          },
          'Lorsque vous visitez le site, nous comptons les visites et quelques actions, comme l’inscription ou le changement de langue, sans cookies et sans vous identifier. Ces statistiques n’incluent jamais votre numéro. Comme tout site web, notre hébergeur enregistre aussi des données techniques sur chaque requête, comme votre adresse IP et votre navigateur, pour assurer le fonctionnement et la sécurité du site.',
          'Nous ne vous demandons ni votre nom, ni votre adresse e-mail, ni aucune information financière.',
        ],
      },
      {
        id: 'why',
        heading: 'Pourquoi nous le collectons',
        body: [
          'Nous utilisons votre numéro uniquement pour :',
          {
            list: [
              'vous envoyer un SMS au lancement de Lynk, ainsi que les informations importantes sur ce lancement ;',
              'nous assurer que chaque numéro ne s’inscrit qu’une seule fois ;',
              'savoir, au total, combien de personnes attendent et dans quelle langue.',
            ],
          },
          'Ce traitement repose sur votre consentement, que vous donnez en cochant la case lors de l’inscription. Vous pouvez le retirer à tout moment, comme expliqué ci-dessous.',
          'Nous n’utiliserons pas votre numéro à des fins publicitaires, et nous ne le vendrons jamais.',
        ],
      },
      {
        id: 'where',
        heading: 'Où il est conservé',
        body: [
          'Vos informations d’inscription sont conservées au Rwanda, comme l’exige la loi rwandaise. Elles nous parviennent par une connexion chiffrée, et seules les personnes de Lynk qui en ont besoin peuvent y accéder.',
        ],
      },
      {
        id: 'sharing',
        heading: 'Avec qui nous le partageons',
        body: [
          'Nous partageons votre numéro uniquement avec le service qui envoie nos SMS, et seulement pour qu’il puisse les envoyer. Ce prestataire ne peut l’utiliser à aucune autre fin.',
          'Nous pouvons aussi communiquer des informations lorsque la loi l’exige, par exemple pour répondre à une demande valable d’une autorité rwandaise.',
        ],
      },
      {
        id: 'kept',
        heading: 'Combien de temps nous le gardons',
        body: [
          'Nous conservons vos informations d’inscription jusqu’à ce que nous vous ayons prévenu du lancement, et au plus 12 mois après le lancement de Lynk. Nous les supprimons ensuite. Si vous ouvrez un compte Lynk avant cette date, c’est l’avis de confidentialité de l’application qui s’applique à partir de ce moment.',
          'Si vous nous demandez de retirer votre numéro, nous le supprimons rapidement et vous le confirmons.',
        ],
      },
      {
        id: 'rights',
        heading: 'Vos droits',
        body: [
          'En vertu de la loi rwandaise relative à la protection des données à caractère personnel et de la vie privée (loi n° 058/2021), vous pouvez :',
          {
            list: [
              'demander une copie des données personnelles que nous détenons sur vous ;',
              'nous demander de les corriger ;',
              'nous demander de les supprimer et de cesser de vous envoyer des SMS ;',
              'vous opposer à leur utilisation, ou nous demander de la limiter ;',
              'demander vos données dans un format que vous pouvez emporter ailleurs.',
            ],
          },
          'Pour exercer ces droits, écrivez-nous à {email} depuis n’importe quelle adresse, en indiquant le numéro avec lequel vous vous êtes inscrit. Nous pourrons envoyer un SMS à ce numéro pour confirmer que la demande vient bien de vous.',
          'Si vous n’êtes pas satisfait de la manière dont nous traitons vos données, vous pouvez déposer une plainte auprès de la National Cyber Security Authority (NCSA), l’autorité rwandaise de protection des données.',
        ],
      },
      {
        id: 'age',
        heading: 'Âge',
        body: [
          'La liste d’attente est réservée aux personnes de 18 ans et plus. Si vous pensez qu’une personne plus jeune s’est inscrite, écrivez-nous et nous retirerons son numéro.',
        ],
      },
      {
        id: 'changes',
        heading: 'Modifications de cet avis',
        body: [
          'Si nous changeons la façon dont nous utilisons vos données, nous mettrons à jour cet avis et la date indiquée en haut. Si un changement est important, nous vous préviendrons par SMS avant qu’il ne s’applique.',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact',
        body: [
          'Pour toute question sur cet avis ou sur vos données, écrivez-nous à {email} ou appelez le {phone}. Voir aussi nos {terms}.',
        ],
      },
    ],
  },

  rw: {
    title: "Itangazo ry'ibanga ry'amakuru",
    summary:
      "Iri tangazo risobanura amakuru Lynk ikusanya iyo usuye uru rubuga cyangwa wiyandikishije ku rutonde rw'abategereje, impamvu tuyakusanya, n'amahitamo ufite. Ni rigufi kuko dukusanya amakuru make cyane.",
    sections: [
      {
        id: 'who-we-are',
        heading: 'Abo turi bo',
        body: [
          "Lynk (“twe”) irimo gukora porogaramu yo kuzigama, gushora imari no kubona amatike, wenyine cyangwa n'abantu wizeye. Dukorera i Kigali mu Rwanda, kandi ni twe dushinzwe amakuru bwite avugwa muri iri tangazo.",
          'Watugeraho kuri {email}, kuri {phone}, cyangwa kuri aderesi {address}.',
        ],
      },
      {
        id: 'what-we-collect',
        heading: 'Ibyo dukusanya',
        body: [
          'Iyo wiyandikishije ku rutonde, dukusanya:',
          {
            list: [
              'nimero ya telefoni yawe igendanwa;',
              "uko wemeye ko tukoherereza ubutumwa bugufi ku bijyanye no gutangira kwa Lynk, n'igihe wabyemereye;",
              "ururimi wasomagamo urubuga, n'ifishi wakoresheje wiyandikisha.",
            ],
          },
          "Iyo usuye urubuga, tubara inshuro rusurwa n'ibikorwa bike, nko kwiyandikisha cyangwa guhindura ururimi, nta cookies dukoresheje kandi tutakumenya. Iyo mibare ntijya irimo nimero yawe. Nk'izindi mbuga zose, ikigo kitubikira urubuga kibika kandi amakuru ya tekiniki kuri buri gusura, nka aderesi ya IP na mushakisha ukoresha, kugira ngo urubuga rukore neza kandi rutekane.",
          "Ntitukubaza izina ryawe, aderesi ya imeyili cyangwa amakuru y'imari.",
        ],
      },
      {
        id: 'why',
        heading: 'Impamvu tubikusanya',
        body: [
          'Nimero yawe tuyikoresha gusa kugira ngo:',
          {
            list: [
              "tukoherereze ubutumwa bugufi Lynk nitangira, n'amakuru y'ingenzi yerekeye uko gutangira;",
              'tumenye neza ko buri nimero yiyandikisha rimwe gusa;',
              "tumenye, muri rusange, umubare w'abategereje n'ururimi bakoresha.",
            ],
          },
          "Ibi tubikora dushingiye ku cyemezo cyawe, ugaragaza ushyira akamenyetso mu kazu igihe wiyandikisha. Ushobora kucyisubiraho igihe icyo ari cyo cyose, nk'uko bisobanurwa hepfo.",
          'Ntituzakoresha nimero yawe mu kwamamaza, kandi ntituzigera tuyigurisha.',
        ],
      },
      {
        id: 'where',
        heading: 'Aho bibikwa',
        body: [
          "Amakuru y'iyandikisha ryawe abikwa mu Rwanda, nk'uko amategeko y'u Rwanda abiteganya. Atugeraho binyuze mu murongo urinzwe, kandi abakozi ba Lynk bayakeneye ni bo bonyine bashobora kuyabona.",
        ],
      },
      {
        id: 'sharing',
        heading: 'Abo tuyasangiza',
        body: [
          'Nimero yawe tuyisangiza gusa serivisi itwoherereza ubutumwa bugufi, kandi kugira ngo ibwohereze gusa. Iyo serivisi ntiyemerewe kuyikoresha ikindi.',
          "Dushobora kandi gutanga amakuru igihe amategeko abidusaba, urugero dusubiza ubusabe bwemewe bw'urwego rwa Leta y'u Rwanda.",
        ],
      },
      {
        id: 'kept',
        heading: 'Igihe tuyabika',
        body: [
          "Amakuru y'iyandikisha ryawe tuyabika kugeza tukumenyesheje ko Lynk yatangiye, kandi ntarenza amezi 12 nyuma y'uko Lynk itangira. Nyuma yaho turayasiba. Nufungura konti ya Lynk mbere y'icyo gihe, itangazo ry'ibanga rya porogaramu ni ryo rizakurikizwa uhereye icyo gihe.",
          'Nudusaba gukura nimero yawe ku rutonde, turayisiba vuba kandi tukakumenyesha ko byakozwe.',
        ],
      },
      {
        id: 'rights',
        heading: 'Uburenganzira bwawe',
        body: [
          "Hakurikijwe itegeko ry'u Rwanda ryerekeye kurengera amakuru bwite n'ibanga ry'ubuzima bwite (Itegeko n° 058/2021), ushobora:",
          {
            list: [
              "gusaba kopi y'amakuru bwite tugufiteho;",
              'kudusaba kuyakosora;',
              'kudusaba kuyasiba no guhagarika kukoherereza ubutumwa;',
              'kwanga uko tuyakoresha, cyangwa kudusaba kubigabanya;',
              'gusaba amakuru yawe mu buryo ushobora kuyajyana ahandi.',
            ],
          },
          'Kugira ngo ukoreshe ubu burenganzira, twandikire kuri {email} ukoresheje aderesi iyo ari yo yose, utubwire nimero wiyandikishijeho. Dushobora kohereza ubutumwa kuri iyo nimero kugira ngo twemeze ko ubusabe ari ubwawe.',
          "Niba utishimiye uko dufata amakuru yawe, ushobora gutanga ikirego mu Kigo cy'Igihugu gishinzwe Umutekano w'Ikoranabuhanga (NCSA), urwego rushinzwe kurengera amakuru bwite mu Rwanda.",
        ],
      },
      {
        id: 'age',
        heading: 'Imyaka',
        body: [
          "Urutonde rw'abategereje ni urw'abantu bafite imyaka 18 kuzamura. Niba ukeka ko umuntu utarageza kuri iyo myaka yiyandikishije, twandikire tuzakuraho nimero ye.",
        ],
      },
      {
        id: 'changes',
        heading: 'Impinduka kuri iri tangazo',
        body: [
          "Nituhindura uko dukoresha amakuru yawe, tuzavugurura iri tangazo n'itariki iri hejuru. Niba impinduka ari ingenzi, tuzabikumenyesha mbere binyuze mu butumwa bugufi.",
        ],
      },
      {
        id: 'contact',
        heading: 'Twandikire',
        body: [
          'Ufite ikibazo kuri iri tangazo cyangwa ku makuru yawe? Twandikire kuri {email} cyangwa uduhamagare kuri {phone}. Reba kandi {terms}.',
        ],
      },
    ],
  },
};
