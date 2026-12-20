import type { PostText } from './block';

/**
 * "Saving a little every week: a simple plan that sticks" (R97). Saving as the home page says it:
 * a goal, daily, weekly or monthly, automatic, round-ups, withdraw when you need it. No interest
 * or returns. The sums are checked by tests/unit/pages-content.test.ts.
 */
export const weeklySaving = {
  amounts: { weekly: 2000, year: 104000, goal: 100000, perWeek: 4000, price: 1700, rounded: 2000 },
  body: {
    en: [
      {
        p: 'Most of us mean to save. The trouble is usually the plan: wait for the end of the month, see what is left, put that aside. By then, not much is left.',
      },
      { h: 'Why small and regular beats big and rare' },
      {
        p: 'A small amount saved every week is easier to keep up than a big amount kept for a good month. It fits around rent, school fees and surprises. And because it happens every week, it becomes a habit instead of a decision you have to make again and again.',
      },
      {
        p: 'Small amounts also add up faster than they look: {weekly} a week is {year} after a year.',
      },
      { h: 'A plan in four steps' },
      {
        steps: [
          'Choose a goal with an amount and a date. “Save more” is hard to keep; “{goal} for school fees in six months” is a plan.',
          'Divide it into weeks. Six months is about 25 weeks, so {goal} means {perWeek} a week.',
          'Save on the day the money arrives. Put your amount aside first, before spending starts, not with whatever is left at the end of the week.',
          "Keep it apart. Savings that sit next to spending money tend to get spent, so keep them somewhere you don't pay from every day.",
        ],
      },
      { h: 'When a week goes wrong' },
      {
        p: "Some weeks you won't manage it. That's normal. Don't try to make it all up at once, and don't drop the plan: just save again next week. If {perWeek} turns out to be too much, lower it. A smaller amount you keep up beats a bigger one you give up on.",
      },
      {
        p: 'Rounding up helps too. If something costs {price}, put aside the difference up to {rounded}. You will hardly notice it, and it adds up.',
      },
      {
        p: 'This is how saving will work in Lynk. When Lynk launches, you will set a goal, choose to save daily, weekly or monthly, and let it happen automatically. You will be able to round up your payments, and withdraw when you need to.',
      },
    ],
    fr: [
      {
        p: 'Nous avons presque tous l’intention d’épargner. Le problème, c’est souvent la méthode : attendre la fin du mois, voir ce qui reste, et le mettre de côté. À ce moment-là, il ne reste pas grand-chose.',
      },
      { h: 'Pourquoi peu mais souvent vaut mieux que beaucoup mais rarement' },
      {
        p: 'Un petit montant épargné chaque semaine est plus facile à tenir qu’une grosse somme réservée aux bons mois. Il trouve sa place entre le loyer, les frais de scolarité et les imprévus. Et comme il revient chaque semaine, il devient une habitude plutôt qu’une décision à reprendre sans cesse.',
      },
      {
        p: 'Les petits montants s’additionnent aussi plus vite qu’on ne le croit : {weekly} par semaine, c’est {year} au bout d’un an.',
      },
      { h: 'Un plan en quatre étapes' },
      {
        steps: [
          'Choisissez un objectif avec un montant et une date. « Épargner plus » est difficile à tenir ; « {goal} pour les frais de scolarité dans six mois » est un plan.',
          'Découpez-le en semaines. Six mois font environ 25 semaines : {goal}, c’est donc {perWeek} par semaine.',
          'Épargnez le jour où l’argent arrive. Mettez votre montant de côté en premier, avant les dépenses, et non avec ce qui reste en fin de semaine.',
          'Gardez-le à part. L’épargne posée à côté de l’argent du quotidien finit souvent dépensée : gardez-la là où vous ne payez pas tous les jours.',
        ],
      },
      { h: 'Quand une semaine se passe mal' },
      {
        p: 'Certaines semaines, vous n’y arriverez pas. C’est normal. N’essayez pas de tout rattraper d’un coup, et n’abandonnez pas le plan : épargnez simplement la semaine suivante. Si {perWeek} se révèle trop élevé, baissez le montant. Un petit montant que l’on tient vaut mieux qu’un gros que l’on abandonne.',
      },
      {
        p: 'Arrondir aide aussi. Si un achat coûte {price}, mettez de côté la différence jusqu’à {rounded}. Vous le remarquerez à peine, et cela s’additionne.',
      },
      {
        p: 'C’est ainsi que l’épargne fonctionnera dans Lynk. Au lancement de Lynk, vous fixerez un objectif, choisirez d’épargner chaque jour, chaque semaine ou chaque mois, et l’épargne se fera automatiquement. Vous pourrez arrondir vos paiements, et retirer quand vous en aurez besoin.',
      },
    ],
    rw: [
      {
        p: "Abenshi muri twe tuba dushaka kuzigama. Ikibazo akenshi ni uburyo: gutegereza impera z'ukwezi, ukareba ibisigaye, ukabibika. Icyo gihe, haba hasigaye make.",
      },
      { h: 'Impamvu make kenshi aruta menshi rimwe na rimwe' },
      {
        p: "Amafaranga make uzigama buri cyumweru yoroshye gukomeza kuruta amafaranga menshi ugenera ukwezi kwagenze neza. Abona umwanya hagati y'ubukode, amafaranga y'ishuri n'ibitunguranye. Kandi kubera ko bikorwa buri cyumweru, bihinduka akamenyero aho kuba icyemezo ugomba gufata buri gihe.",
      },
      {
        p: "Amafaranga make kandi yiyongera vuba kuruta uko bigaragara: {weekly} buri cyumweru, bivuga {year} nyuma y'umwaka.",
      },
      { h: 'Gahunda mu ntambwe enye' },
      {
        steps: [
          "Hitamo intego ifite amafaranga n'itariki. “Kuzigama byinshi” biragoye gukomeza; “{goal} yo kwishyura ishuri mu mezi atandatu” ni gahunda.",
          "Yigabanye mu byumweru. Amezi atandatu ni nk'ibyumweru 25, bityo {goal} bivuga {perWeek} buri cyumweru.",
          "Zigama umunsi amafaranga yinjiye. Banza ushyire ku ruhande ayo wagennye, mbere y'uko utangira gukoresha, aho gutegereza ibisigaye mu mpera z'icyumweru.",
          "Uyabike ukwayo. Ubwizigame buri hamwe n'amafaranga ukoresha buri munsi akenshi burakoreshwa, bityo ububike ahantu utishyuriraho buri munsi.",
        ],
      },
      { h: 'Iyo icyumweru kitagenze neza' },
      {
        p: 'Hari ibyumweru utazabishobora. Ni ibisanzwe. Ntugerageze kubyishyura byose icyarimwe, kandi ntureke gahunda: zigama gusa icyumweru gikurikira. Niba {perWeek} ari menshi, uyagabanye. Amafaranga make ushobora gukomeza aruta menshi ureka.',
      },
      {
        p: 'Gushyira ku ruhande ibisigara na byo bifasha. Niba ikintu kigura {price}, shyira ku ruhande ikinyuranyo kugeza kuri {rounded}. Ntuzabibona cyane, kandi biriyongera.',
      },
      {
        p: 'Uku ni ko kuzigama kuzakorwa kuri Lynk. Igihe Lynk izaba yatangiye, uzashyiraho intego, uhitemo kuzigama buri munsi, buri cyumweru cyangwa buri kwezi, kandi bikorwe mu buryo bwikora. Uzashobora gushyira ku ruhande ibisigara ku byo wishyura, no kubikuza igihe ubikeneye.',
      },
    ],
  },
} satisfies PostText;
