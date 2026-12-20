import type { PostText } from './block';

/**
 * "Splitting a concert ticket without the awkward chase" (R97). Tickets as the home page says them:
 * save for the big show before tickets drop, split the ticket with your friends. No organiser or
 * ticketing partner named. The sum is checked by tests/unit/pages-content.test.ts.
 */
export const splitTickets = {
  amounts: { ticket: 20000, perWeek: 2500 },
  body: {
    en: [
      {
        p: 'The plan always starts well. Someone shares the poster in the group chat, everyone is in, and one friend buys all the tickets. Then comes the hard part: getting the money back.',
      },
      { h: 'Why it gets awkward' },
      {
        p: "When one person pays for everyone, they become the group's lender without asking to be. Some friends pay back the same day, some the week after, some forget. Nobody wants to be the one sending reminders, and nobody enjoys receiving them. Money between friends works best when nobody is left owing anyone.",
      },
      { h: 'Plan it before tickets drop' },
      {
        list: [
          'Agree early. As soon as the event is announced, decide together who is going and what each of you can spend, before tickets go on sale.',
          'Count the whole night. The ticket is only part of it: add transport, food and drinks, so nobody gets a surprise.',
          'Save for it ahead. If the show is two months away, a {ticket} ticket is {perWeek} a week for eight weeks.',
          'Everyone pays their own share. If each person pays their part when you book, there is nothing to chase afterwards.',
        ],
      },
      { h: 'When plans change' },
      {
        p: "Sometimes someone can't make it. Agree what happens before it does: they might pass their ticket to another friend, or sell it on if the organiser allows it. A rule agreed in advance is much easier than a debate on the day.",
      },
      {
        p: 'Lynk will help with both halves of the night. When Lynk launches, you will be able to save for the big show before tickets drop, and split the ticket with your friends, so everyone pays their own share. You enjoy the concert, and nobody chases anyone.',
      },
    ],
    fr: [
      {
        p: 'Le plan commence toujours bien. Quelqu’un partage l’affiche dans le groupe, tout le monde est partant, et un ami achète tous les billets. Vient ensuite la partie difficile : récupérer l’argent.',
      },
      { h: 'Pourquoi ça devient gênant' },
      {
        p: 'Quand une personne paie pour tout le monde, elle devient le prêteur du groupe sans l’avoir demandé. Certains amis remboursent le jour même, d’autres la semaine suivante, d’autres oublient. Personne ne veut être celui qui envoie des rappels, et personne n’aime en recevoir. Entre amis, l’argent se passe mieux quand personne ne reste en dette.',
      },
      { h: 'Organisez-vous avant l’ouverture des billets' },
      {
        list: [
          'Décidez tôt. Dès que l’événement est annoncé, voyez ensemble qui vient et combien chacun peut dépenser, avant la mise en vente des billets.',
          'Comptez toute la soirée. Le billet n’en est qu’une partie : ajoutez le transport, à manger et à boire, pour que personne n’ait de surprise.',
          'Épargnez à l’avance. Si le concert a lieu dans deux mois, un billet à {ticket}, c’est {perWeek} par semaine pendant huit semaines.',
          'Chacun paie sa part. Si chacun règle sa part au moment de la réservation, il n’y a plus rien à réclamer ensuite.',
        ],
      },
      { h: 'Quand les plans changent' },
      {
        p: 'Parfois, quelqu’un ne peut plus venir. Convenez à l’avance de ce qui se passe dans ce cas : il peut donner son billet à un autre ami, ou le revendre si l’organisateur l’autorise. Une règle fixée à l’avance est bien plus simple qu’un débat le jour même.',
      },
      {
        p: 'Lynk vous aidera pour les deux moitiés de la soirée. Au lancement de Lynk, vous pourrez épargner pour le grand concert avant l’ouverture des billets, et partager le billet avec vos amis, pour que chacun paie sa part. Vous profitez du concert, et personne ne court après personne.',
      },
    ],
    rw: [
      {
        p: "Gahunda buri gihe itangira neza. Umuntu asangiza itangazo ry'igitaramo mu itsinda muganiriramo, buri wese akemera kujyayo, maze inshuti imwe ikagura amatike yose. Hanyuma hakaza igice kigoye: kugaruza amafaranga.",
      },
      { h: 'Impamvu bitera ipfunwe' },
      {
        p: "Iyo umuntu umwe yishyuriye bose, aba abaye ugurije itsinda atabisabye. Inshuti zimwe zimwishyura uwo munsi, izindi mu cyumweru gikurikira, izindi zikibagirwa. Nta n'umwe ushaka kuba ari we wibutsa abandi, kandi nta n'umwe ukunda kwibutswa. Amafaranga hagati y'inshuti agenda neza iyo nta n'umwe usigara afitiye undi umwenda.",
      },
      { h: "Mubitegure mbere y'uko amatike atangira kugurishwa" },
      {
        list: [
          "Mwemeranye kare. Igitaramo kikimara gutangazwa, mufatire hamwe umwanzuro ku bazajyayo n'amafaranga buri wese ashobora gukoresha, mbere y'uko amatike atangira kugurishwa.",
          "Mubare ijoro ryose. Itike ni igice kimwe gusa: mwongeremo urugendo, ibyo kurya n'ibyo kunywa, kugira ngo hatagira utungurwa.",
          'Muzigame mbere. Niba igitaramo kizaba mu mezi abiri, itike ya {ticket} ni {perWeek} buri cyumweru mu byumweru umunani.',
          'Buri wese yishyura igice cye. Iyo buri muntu yishyuye igice cye igihe mugura amatike, nta wukurikirana undi nyuma.',
        ],
      },
      { h: 'Iyo gahunda ihindutse' },
      {
        p: 'Rimwe na rimwe hari utabasha kuza. Mwemeranye mbere icyo bizakorwa: ashobora guha itike ye indi nshuti, cyangwa akayigurisha niba uwateguye igitaramo abyemera. Itegeko mwemeranyijweho mbere ryoroshye kuruta impaka ku munsi nyirizina.',
      },
      {
        p: "Lynk izabafasha ku mpande zombi z'ijoro. Igihe Lynk izaba yatangiye, uzashobora kuzigamira igitaramo gikomeye mbere y'uko amatike atangira kugurishwa, no kugabana itike n'inshuti zawe, kugira ngo buri wese yishyure igice cye. Wishimire igitaramo, kandi nta wirukankana undi.",
      },
    ],
  },
} satisfies PostText;
