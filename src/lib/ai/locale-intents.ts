// Conservative phrase-level routing for frequent public questions. The original
// user message is always retained for generation; these aliases only guide retrieval.
const rules: readonly [RegExp, string][] = [
  [
    /\b(wane ne wanda ya kafa|waye ya kafa|wanda ya kafa|shugaban octalve)\b/,
    "who is the founder of octalve",
  ],
  [
    /\b(tani oludasile|ta ni oludasile|tani o da octalve sile|eni to da octalve sile)\b/,
    "who is the founder of octalve",
  ],
  [
    /\b(qui a fonde|fondateur d octalve|qui dirige octalve|pdg d octalve)\b/,
    "who is the founder of octalve",
  ],
  [
    /\b(yaya zan tuntubi octalve|yadda zan tuntubi octalve|lambar waya|adireshin imel|taimakon abokan ciniki|ina son magana da mutum)\b/,
    "contact octalve",
  ],
  [
    /\b(bawo ni mo se le kan si octalve|bawo ni mo se le ba octalve soro|nomba foonu|adir esi imeeli|iranlowo onibara|mo fe ba eniyan soro)\b/,
    "contact octalve",
  ],
  [
    /\b(comment contacter octalve|numero de telephone|adresse e mail|service client|parler a un conseiller)\b/,
    "contact octalve",
  ],
  [
    /\b(aikin nawa|aikina|halin aikina|ci gaban aikina|shiga workspace)\b/,
    "my project status",
  ],
  [
    /\b(ise mi|ipo ise mi|ilosiwaju ise mi|wo ise mi|wole si workspace)\b/,
    "my project status",
  ],
  [
    /\b(mon projet|suivre mon projet|avancement de mon projet|portail client|connexion workspace)\b/,
    "my project status",
  ],
  [
    /\b(menene octalve|me octalve ke yi|ayyukan octalve|wace irin kamfani ce octalve)\b/,
    "what is octalve",
  ],
  [
    /\b(kini octalve|ki ni octalve|kini octalve n se|awon ise octalve)\b/,
    "what is octalve",
  ],
  [
    /\b(qu est ce qu octalve|que fait octalve|quels services propose octalve|activites d octalve)\b/,
    "what is octalve",
  ],
  [
    /\b(rajistar kasuwanci|rijistar kamfani|yin rijistar kamfani)\b/,
    "octalve leap business registration",
  ],
  [
    /\b(iforukosile owo|iforukosile ile ise|foruko sile fun ile ise)\b/,
    "octalve leap business registration",
  ],
  [
    /\b(immatriculation d entreprise|enregistrement d entreprise|creation juridique d entreprise)\b/,
    "octalve leap business registration",
  ],
  [
    /\b(gina gidan yanar gizo|kirkirar gidan yanar gizo|gina shafin yanar gizo)\b/,
    "octalve lab website development",
  ],
  [
    /\b(ko oju opo wẹẹbu|ko oju opo weebu|ida oju opo weebu|se oju opo weebu)\b/,
    "octalve lab website development",
  ],
  [
    /\b(creation de site web|concevoir un site web|developpement web)\b/,
    "octalve lab website development",
  ],
  [/\b(shawarar kasuwanci|dabarun kasuwanci)\b/, "octalve consult strategy"],
  [
    /\b(imoran owo|imoran iṣowo|imoran isowo|eto idagbasoke owo)\b/,
    "octalve consult strategy",
  ],
  [
    /\b(conseil en strategie|strategie d entreprise|conseil aux entreprises)\b/,
    "octalve consult strategy",
  ],
  [
    /\b(ajiye shafin yanar gizo|masaukin yanar gizo)\b/,
    "octalve cloud web hosting",
  ],
  [
    /\b(alejo gbigba oju opo weebu|gbigba oju opo weebu sile)\b/,
    "octalve cloud web hosting",
  ],
  [
    /\b(hebergement web|heberger un site|hebergement de site)\b/,
    "octalve cloud web hosting",
  ],
  [
    /\b(kayayyakin dijital|samfurin dijital)\b/,
    "octalve vault digital products",
  ],
  [
    /\b(awon ohun elo oni nom ba|awon ohun elo oni nomba|ohun elo oni nomba)\b/,
    "octalve vault digital products",
  ],
  [
    /\b(produits numeriques|ressources numeriques|modeles numeriques)\b/,
    "octalve vault digital products",
  ],
  [
    /\b(aikin kai tsaye|sarrafawa ta atomatik|tsarin kasuwanci ta atomatik)\b/,
    "octalve one automation",
  ],
  [
    /\b(ise adaase|eto ise adaase|ise laifọwọyi|ise laifowoyi)\b/,
    "octalve one automation",
  ],
  [
    /\b(automatisation des processus|automatiser mon entreprise|logiciel d automatisation)\b/,
    "octalve one automation",
  ],
  [
    /\b(ayyukan da kuka yi|ayyukan baya|misalan ayyukanku)\b/,
    "previous work portfolio",
  ],
  [
    /\b(awon ise ti e ti se|awon ise tele|apeere awon ise)\b/,
    "previous work portfolio",
  ],
  [
    /\b(projets precedents|realisations precedentes|exemples de realisations)\b/,
    "previous work portfolio",
  ],
  [/\b(kungiyar shugabanni|shugabannin octalve)\b/, "octalve leadership team"],
  [/\b(egbe olori|awon olori octalve)\b/, "octalve leadership team"],
  [/\b(equipe dirigeante|equipe de direction)\b/, "octalve leadership team"],
  [/\b(wurin aiki na hadin gwiwa|wurin aiki tare)\b/, "octalve node coworking"],
  [/\b(ibi ise apapo|ibi ise papọ|ibi ise papo)\b/, "octalve node coworking"],
  [
    /\b(espace de coworking|espace de travail partage)\b/,
    "octalve node coworking",
  ],
];
export function localizedIntent(normalized: string) {
  // Do not drop named package or pricing qualifiers, account details or multi-intent questions.
  if (
    /\b(price|pricing|cost|package|plan|prix|tarif|combien|farashi|nawa|iye|owo lo|account|password|secret|invoice|otp)\b/.test(
      normalized,
    )
  )
    return normalized;
  const matches = rules
    .filter(([pattern]) => pattern.test(normalized))
    .map(([, value]) => value);
  return new Set(matches).size === 1 ? matches[0] : normalized;
}
