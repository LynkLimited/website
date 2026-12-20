import type { PostText } from './block';

/**
 * "Shares and bonds on the Rwanda Stock Exchange, in plain words" (R97). General education, no
 * figures and no company names. It ends with the footer's broker sentence and the Invest section's
 * risk line, word for word in each language.
 */
export const sharesBonds = {
  amounts: {},
  body: {
    en: [
      {
        p: "Investing can sound like something for bankers and big companies. It isn't. When you buy a share or a bond, you are doing something simple: putting your money into a business, or lending it to the country, in the hope of getting more back over time.",
      },
      { h: 'A share: a small piece of a company' },
      {
        p: 'A company can divide its ownership into many equal pieces, called shares. When you buy one, you own a small part of that company. The Rwanda Stock Exchange lists companies that many Rwandans already know and use.',
      },
      {
        p: 'A share can reward you in two ways. When the company makes a profit, it may pay part of it to its owners: this is called a dividend. And if the company does well, its share price can rise, so your piece is worth more when you sell it. Neither is promised. Dividends can be cut, and share prices can fall as well as rise.',
      },
      { h: 'A bond: a loan with a schedule' },
      {
        p: 'A bond is a loan. When you buy a government bond, you lend money to the Government of Rwanda for a set number of years. In return, it pays you interest on agreed dates, and repays what you lent when the bond ends, which is called maturity.',
      },
      {
        p: 'Bonds tend to be steadier than shares, because the payments are agreed in advance. They are not free of risk, though: if you sell a bond before it matures, you get the price buyers will pay that day, which can be more or less than you paid.',
      },
      { h: 'How buying works' },
      {
        p: "You don't buy shares or bonds over a counter. You place an order through a licensed broker, who buys them on the stock exchange for you and holds them in an account in your name. The exchange matches buyers and sellers during its trading hours, so an order placed in the evening is filled when the market next opens.",
      },
      { h: 'Small amounts, given time' },
      {
        p: "You don't need a large sum to begin. Putting in a little regularly can matter more than waiting until you have a lot, and over the years, dividends, interest and growth can add up, especially if you reinvest them. A few habits help:",
      },
      {
        list: [
          "Invest only money you won't need soon, and keep some savings aside for emergencies first.",
          'Spread your money: several companies and some bonds are steadier than a single share.',
          'Think in years, not weeks. Prices move every day; what matters is the long run.',
        ],
      },
      {
        p: 'When Lynk launches, you will be able to start with a small amount, place an order any time, and see everything you own in one place. Investing will be offered through a licensed broker partner, subject to regulatory approval.',
      },
      { p: 'Investing involves risk. The value of investments can go down as well as up.' },
    ],
    fr: [
      {
        p: 'Investir peut sembler réservé aux banquiers et aux grandes entreprises. Ce n’est pas le cas. Quand vous achetez une action ou une obligation, vous faites quelque chose de simple : vous placez votre argent dans une entreprise, ou vous le prêtez au pays, dans l’espoir d’en récupérer davantage avec le temps.',
      },
      { h: 'Une action : un petit morceau d’entreprise' },
      {
        p: 'Une entreprise peut diviser sa propriété en nombreuses parts égales, appelées actions. Quand vous en achetez une, vous possédez une petite partie de cette entreprise. La Bourse du Rwanda cote des entreprises que beaucoup de Rwandais connaissent et utilisent déjà.',
      },
      {
        p: 'Une action peut vous rapporter de deux façons. Quand l’entreprise fait des bénéfices, elle peut en verser une partie à ses propriétaires : c’est le dividende. Et si l’entreprise se porte bien, le cours de son action peut monter, et votre part vaut alors plus quand vous la vendez. Rien de cela n’est garanti. Les dividendes peuvent être réduits, et le cours d’une action peut baisser comme monter.',
      },
      { h: 'Une obligation : un prêt avec un calendrier' },
      {
        p: 'Une obligation est un prêt. Quand vous achetez une obligation d’État, vous prêtez de l’argent au gouvernement du Rwanda pour un nombre d’années fixé. En échange, il vous verse des intérêts à des dates convenues, et vous rembourse la somme prêtée à la fin, à l’échéance.',
      },
      {
        p: 'Les obligations sont en général plus stables que les actions, car les paiements sont fixés à l’avance. Elles ne sont pas sans risque pour autant : si vous vendez une obligation avant son échéance, vous obtenez le prix que les acheteurs paient ce jour-là, qui peut être supérieur ou inférieur à ce que vous avez payé.',
      },
      { h: 'Comment on achète' },
      {
        p: 'On n’achète pas des actions ou des obligations au guichet. Vous passez un ordre auprès d’un courtier agréé, qui les achète pour vous en Bourse et les conserve sur un compte à votre nom. La Bourse rapproche acheteurs et vendeurs pendant ses heures de cotation : un ordre passé le soir est donc exécuté à la prochaine ouverture du marché.',
      },
      { h: 'De petits montants, avec le temps' },
      {
        p: 'Pas besoin d’une grosse somme pour commencer. Placer un peu régulièrement peut compter davantage qu’attendre d’avoir beaucoup, et au fil des années, dividendes, intérêts et croissance peuvent s’additionner, surtout si vous les réinvestissez. Quelques habitudes aident :',
      },
      {
        list: [
          'N’investissez que l’argent dont vous n’aurez pas besoin de sitôt, et gardez d’abord une épargne de côté pour les imprévus.',
          'Répartissez votre argent : plusieurs entreprises et quelques obligations sont plus stables qu’une seule action.',
          'Pensez en années, pas en semaines. Les cours bougent chaque jour ; ce qui compte, c’est le long terme.',
        ],
      },
      {
        p: 'Au lancement de Lynk, vous pourrez commencer avec un petit montant, passer un ordre à tout moment et voir tout ce que vous possédez au même endroit. L’investissement sera proposé par l’intermédiaire d’un courtier partenaire agréé, sous réserve de l’approbation des autorités de régulation.',
      },
      {
        p: 'Investir comporte des risques. La valeur des investissements peut baisser comme monter.',
      },
    ],
    rw: [
      {
        p: "Gushora imari bishobora kumvikana nk'ibintu by'abanyabanki n'ibigo binini. Si ko biri. Iyo uguze umugabane cyangwa urupapuro mpeshamwenda, uba ukoze ikintu cyoroshye: ushyira amafaranga yawe mu kigo cy'ubucuruzi, cyangwa ukayaguriza igihugu, wizeye kuzabona arenze ayo washyizemo uko igihe gihita.",
      },
      { h: "Umugabane: agace gato k'ikigo" },
      {
        p: "Ikigo gishobora kugabanya ubwacyo mu bice byinshi bingana, byitwa imigabane. Iyo uguze umwe, uba utunze agace gato k'icyo kigo. Ku Isoko ry'Imari n'Imigabane ry'u Rwanda, hariho ibigo Abanyarwanda benshi basanzwe bazi kandi bakoresha.",
      },
      {
        p: "Umugabane ushobora kukunguka mu buryo bubiri. Iyo ikigo kibonye inyungu, gishobora guha ba nyiracyo igice cyayo: ibyo byitwa inyungu ku mugabane. Kandi iyo ikigo gikora neza, igiciro cy'umugabane wacyo gishobora kuzamuka, bityo agace kawe kakagira agaciro kanini igihe ukagurishije. Nta na kimwe muri ibyo cyizewe. Inyungu ku mugabane ishobora kugabanywa, kandi igiciro cy'umugabane gishobora kumanuka cyangwa kuzamuka.",
      },
      { h: 'Urupapuro mpeshamwenda: inguzanyo ifite igihe ntarengwa' },
      {
        p: "Urupapuro mpeshamwenda ni inguzanyo. Iyo uguze urupapuro mpeshamwenda rwa Leta, uba ugurije Leta y'u Rwanda amafaranga mu gihe cy'imyaka runaka. Na yo ikwishyura inyungu ku matariki yemejwe, kandi ikagusubiza ayo wayigurije iyo igihe cy'urwo rupapuro kirangiye.",
      },
      {
        p: "Impapuro mpeshamwenda akenshi ntizihindagurika cyane nk'imigabane, kuko ubwishyu buba bwaremejwe mbere. Ariko na zo zigira ingaruka: iyo ugurishije urupapuro mpeshamwenda mbere y'uko igihe cyarwo kirangira, uhabwa igiciro abaguzi bemera kwishyura uwo munsi, gishobora kuba kiri hejuru cyangwa hasi y'icyo waguze.",
      },
      { h: 'Uko kugura bikorwa' },
      {
        p: "Imigabane n'impapuro mpeshamwenda ntibigurirwa ku idirishya. Utanga itegeko ukoresheje umuhuza wemewe, akakugurira ku isoko ry'imari n'imigabane, kandi akabibika kuri konti iri mu izina ryawe. Isoko rihuza abaguzi n'abagurisha mu masaha yaryo y'akazi, bityo itegeko utanze nimugoroba rikorwa isoko ryongeye gufungura.",
      },
      { h: 'Amafaranga make, uko igihe gihita' },
      {
        p: "Ntukeneye amafaranga menshi kugira ngo utangire. Gushyiramo make buri gihe bishobora kugira akamaro kuruta gutegereza kugira menshi, kandi uko imyaka ihita, inyungu ku migabane, inyungu ku nguzanyo n'izamuka ry'agaciro bishobora kwiyongera, cyane cyane iyo ubisubije mu ishoramari. Hari imyitwarire ifasha:",
      },
      {
        list: [
          "Shora gusa amafaranga utazakenera vuba, kandi ubanze ubike ku ruhande amafaranga y'ibihe bitunguranye.",
          "Gabanya amafaranga yawe: ibigo byinshi n'impapuro mpeshamwenda zimwe ntibihindagurika cyane nk'umugabane umwe.",
          "Tekereza mu myaka, si mu byumweru. Ibiciro bihinduka buri munsi; icy'ingenzi ni igihe kirekire.",
        ],
      },
      {
        p: "Igihe Lynk izaba yatangiye, uzashobora gutangira n'amafaranga make, gutanga itegeko igihe icyo ari cyo cyose, no kureba ibyo utunze byose ahantu hamwe. Ishoramari rizatangwa binyuze ku muhuza wemewe mu isoko ry'imari n'imigabane dufatanyije, bitegereje kwemezwa n'inzego zibishinzwe.",
      },
      {
        p: "Gushora imari bigira ingaruka mbi. Agaciro k'imari gashobora kugabanuka cyangwa kwiyongera.",
      },
    ],
  },
} satisfies PostText;
