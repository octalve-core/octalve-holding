import { localizedIntent } from "./locale-intents";
import type { MetricSink, RuntimePolicy } from "./telemetry";
import { semanticSearch, corpusVersion } from "./workspace";
import {
  FOUNDER_KNOWLEDGE_ID,
  PUBLIC_KNOWLEDGE,
  type PublicDocument,
} from "./knowledge/catalog";

export type RetrievedSource = {
  site: string;
  title: string;
  url: string;
  path: string;
};
export type ChatMessage = { role: "user" | "assistant"; content: string };

const stop = new Set(
  "a an the and or to of for in on is are was were what who which how where when why do does did can could would should me my you your us our it its they their this that these those tell please want need know about more much give show help with from have has octalve company business package packages plan plans service services price prices cost costing pricing pay payment".split(
    " ",
  ),
);
export const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const tokens = (s: string) =>
  normalize(s)
    .split(" ")
    .filter((t) => t.length > 1 && !stop.has(t));
const phrase = (s: string, p: string) =>
  !!p && ` ${s} `.includes(` ${normalize(p)} `);
const index = PUBLIC_KNOWLEDGE.map((doc) => ({
  doc,
  title: tokens(doc.title),
  text: tokens(doc.text),
  aliases: doc.aliases.map(normalize),
}));
const averageLength =
  index.reduce((sum, x) => sum + x.text.length, 0) / index.length;
const df = new Map<string, number>();
for (const x of index)
  for (const term of new Set([
    ...x.title,
    ...x.text,
    ...x.aliases.flatMap(tokens),
  ]))
    df.set(term, (df.get(term) ?? 0) + 1);
const idf = (term: string) =>
  Math.log(
    1 +
      (index.length - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5),
  );

/** Only inherit a preceding question for an explicitly referential follow-up. */
export function buildRetrievalQuery(messages: ChatMessage[]) {
  const user = messages.filter((m) => m.role === "user");
  const latest = user.at(-1)?.content ?? "";
  const q = normalize(latest);
  const followup =
    /^(and (how much|what about (it|that|them)|what is included|how long)\b|what about (it|that|them)\b|how much (is it|does it cost|is that)\b|how much$|what (does it|is included|are included|about the price)\b|can (it|they)\b|tell me more\b|what s included\b)/.test(
      q,
    );
  if (!followup || user.length < 2) return latest;
  const earlier = [...user.slice(0, -1)]
    .reverse()
    .find((m) => tokens(m.content).length > 0);
  return earlier ? `${latest}\n${earlier.content}` : latest;
}

type Ranked = { doc: PublicDocument; score: number; exact: boolean };
const supportPrivate = (q: string) =>
  /\b(my|our) (existing |current |pending |octalve )?(project|invoice|payment|account|deliverable|milestone|ticket|order|refund|password)s?\b/.test(
    q,
  ) ||
  /\b(reset password|project status|check payment|track project|track order|forgot password)\b/.test(
    q,
  );
const projectSupport = (q: string) =>
  /\b(project|deliverable|milestone|workspace)\b/.test(q);
const humanSupport = (q: string) =>
  /\b(human (support|agent)|talk to (a )?(human|person|someone)|speak to (a )?(human|person|someone)|customer (service|support)|contact (octalve|support|a human)|office (address|location)|where is octalve|phone number|whatsapp number|email address|complaint)\b/.test(
    q,
  );

export function rankKnowledge(query: string): Ranked[] {
  let q = localizedIntent(normalize(query));
  const explicitModel =
    /\b(octalve (lab|leap|consult|suite|cloud|vault|node|one)|compare|versus|vs)\b/.test(
      q,
    );
  if (
    !explicitModel &&
    /\b(host|hosting|hosted)\b/.test(q) &&
    /\b(website|site|web|domain)\b/.test(q) &&
    !/\b(build|design|develop|redesign)\b/.test(q)
  )
    q += " octalve cloud web hosting";
  if (
    !explicitModel &&
    /\b(automate|automating|automated)\b/.test(q) &&
    /\b(business|process|processes|workflow|workflows)\b/.test(q)
  )
    q += " octalve one automation";
  if (!q) return [];
  if (supportPrivate(q))
    return (
      projectSupport(q) ? ["workspace", "support"] : ["support", "workspace"]
    ).map((id) => ({
      doc: PUBLIC_KNOWLEDGE.find((d) => d.id === id)!,
      score: 100,
      exact: true,
    }));
  if (humanSupport(q))
    return ["support"].map((id) => ({
      doc: PUBLIC_KNOWLEDGE.find((d) => d.id === id)!,
      score: 100,
      exact: true,
    }));
  const founder =
    /\b(founder of octalve|octalve founder|octalve ceo|ceo of octalve|chief executive officer of octalve|who founded octalve|who (is|s) (the )?(founder|ceo|chief executive officer))\b/.test(
      q,
    ) || /^(founder|ceo)$/.test(q);
  const workspace =
    /\b(octalve workspace|client portal|project portal|workspace login|project management portal)\b/.test(
      q,
    ) || q === "workspace";
  if (
    workspace &&
    !/\b(node|physical|coworking|co working|virtual office)\b/.test(q)
  )
    return ["workspace", "support"].map((id) => ({
      doc: PUBLIC_KNOWLEDGE.find((d) => d.id === id)!,
      score: 100,
      exact: true,
    }));
  const qs = [...new Set(tokens(q))];
  const namedModels = index
    .filter(
      (x) => x.doc.kind === "model" && x.doc.model && phrase(q, x.doc.model),
    )
    .map((x) => x.doc.model!);
  const pricing =
    /\b(prices?|pricing|cost|investment|how much|packages?|plans?|quote)\b/.test(
      q,
    );
  const list =
    /\b(all|list|compare|options|packages|plans|pricing|prices)\b/.test(q);
  const portfolioIntent =
    /\b(portfolio|projects (you|have|we)|case studies|previous work|past projects|work you have done|examples of work|client websites)\b/.test(
      q,
    );
  const company =
    /^(octalve|what is octalve|who is octalve|what (does|do) octalve do|tell me about octalve|about octalve|octalve ecosystem|octalve models|what are (the )?octalve models|what services does octalve (provide|offer|have)|what can octalve (do|help with)|what does octalve offer|what are octalve s services)$/.test(
      q,
    );
  const ranked = index
    .flatMap((x) => {
      const d = x.doc;
      if (founder && d.id === FOUNDER_KNOWLEDGE_ID)
        return [{ doc: d, score: 100, exact: true }];
      if (founder && !/\b(compare|team|leadership)\b/.test(q)) return [];
      if (company)
        return d.id === "company" ? [{ doc: d, score: 100, exact: true }] : [];
      if (namedModels.length && d.model && !namedModels.includes(d.model))
        return [];
      if (
        namedModels.length &&
        d.id === "company" &&
        !/\b(ecosystem|models|group)\b/.test(q)
      )
        return [];
      if (
        d.id === FOUNDER_KNOWLEDGE_ID &&
        !founder &&
        !x.aliases.some((a) => phrase(q, a))
      )
        return [];
      if (
        d.kind === "portfolio" &&
        d.id !== "portfolio" &&
        !x.aliases.some((a) => phrase(q, a))
      )
        return [];
      if (
        d.id === "portfolio" &&
        !portfolioIntent &&
        !x.aliases.some((a) => phrase(q, a))
      )
        return [];
      if (
        d.model === "lab" &&
        d.kind === "package" &&
        /\bwebsite\b/.test(q) &&
        !/\bbranding\b/.test(q) &&
        !d.title.includes("Website")
      )
        return [];
      if (
        d.model === "lab" &&
        d.kind === "package" &&
        /\bbranding\b/.test(q) &&
        !/\bwebsite\b/.test(q) &&
        !d.title.includes("Branding")
      )
        return [];
      const matches = qs.filter(
        (t) =>
          x.title.includes(t) ||
          x.text.includes(t) ||
          x.aliases.some((a) => tokens(a).includes(t)),
      );
      const exactAliases = x.aliases.filter(
        (a) =>
          phrase(q, a) &&
          (a.split(" ").length > 1 || (a.length >= 4 && !stop.has(a))),
      );
      const exact = exactAliases.length > 0;
      // Generic price/plan words are not evidence of a named offering.
      if (
        !matches.length &&
        !exact &&
        !(list && namedModels.includes(d.model ?? ""))
      )
        return [];
      let score = 0;
      for (const t of matches) {
        const tf = x.text.filter((w) => w === t).length;
        score +=
          idf(t) *
          (tf
            ? (tf * 2.2) /
              (tf + 1.2 * (0.25 + (0.75 * x.text.length) / averageLength))
            : 0);
        if (x.title.includes(t)) score += idf(t) * 2.1;
        if (x.aliases.some((a) => tokens(a).includes(t))) score += idf(t) * 1.6;
      }
      score += exactAliases.reduce(
        (best, a) => Math.max(best, a.split(" ").length * 5 + 4),
        0,
      );
      if (namedModels.includes(d.model ?? ""))
        score += d.kind === "model" ? 5 : pricing ? 4 : 0;
      if (pricing && d.price && (exact || matches.length > 0)) score += 3;
      if (!pricing && d.kind === "package" && !exact) score *= 0.7;
      if (!pricing && d.id === "support") score *= 0.55;
      return [{ doc: d, score, exact }];
    })
    .filter((r) => r.score >= 3)
    .sort((a, b) => b.score - a.score || a.doc.id.localeCompare(b.doc.id));
  if (!ranked.length) return [];
  const max = ranked[0].score;
  return ranked.filter((r) => r.score >= Math.max(3, max * 0.3)).slice(0, 8);
}

export async function retrieveWebsiteContext(
  query: string,
  signal?: AbortSignal,
  onMetric?: MetricSink,
  policy?: RuntimePolicy | null,
  strictSemantic = false,
) {
  let hybridUsed = false;
  let ranked = rankKnowledge(query);
  // Exact facts, named models, price and account intents must not be displaced by semantic similarity.
  if (
    !ranked.some((r) => r.exact) &&
    !/\b(price|pricing|cost|package|plan|founder|ceo|portfolio|project|workspace|lab|leap|consult|suite|cloud|vault|node|one)\b/.test(
      normalize(query),
    )
  ) {
    const semantic = await semanticSearch(query, signal, onMetric, policy, strictSemantic);

    const scores = new Map(
      ranked.map((r, i) => [r.doc.id, { ...r, fusion: 1 / (60 + i + 1) }]),
    );
    for (const [i, h] of semantic.entries()) {
      const doc = PUBLIC_KNOWLEDGE.find(
        (d) =>
          d.id === h.id &&
          d.visibility === "public" &&
          (d.kind === "model" || d.kind === "company" || d.kind === "support"),
      );
      if (!doc) continue;
      hybridUsed = true;
      const existing = scores.get(doc.id);
      scores.set(doc.id, {
        doc,
        exact: false,
        score: existing?.score ?? 0,
        fusion: (existing?.fusion ?? 0) + 1 / (60 + i + 1),
      });
    }
    ranked = [...scores.values()]
      .sort((a, b) => b.fusion - a.fusion)
      .slice(0, 8);
  }
  const docs = ranked.map((r) => r.doc);
  const sources: RetrievedSource[] = docs
    .filter((d, i) => docs.findIndex((x) => x.url === d.url) === i)
    .map((d) => ({
      site: "Octalve",
      title: d.title,
      url: d.url,
      path: new URL(d.url).pathname,
    }));
  return {
    context: docs
      .map((d) =>
        JSON.stringify({ id: d.id, title: d.title, url: d.url, facts: d.text }),
      )
      .join("\n"),
    sources,
    strongMatch: !!ranked[0] && (ranked[0].exact || ranked[0].score >= 12),
    documents: docs,
    corpusVersion,
    retrievalMode: hybridUsed ? ("hybrid" as const) : ("lexical" as const),
  };
}

export function supportCta(query: string, docs: readonly PublicDocument[]) {
  const q = normalize(query);
  const top = docs[0];
  if (supportPrivate(q) && projectSupport(q))
    return {
      label: "Open Workspace",
      url: "https://workspace.octalve.com",
      description: "Sign in to your own project and account.",
    };
  if (supportPrivate(q))
    return {
      label: "Contact Octalve",
      url: "https://octalve.com/contact",
      description: "Connect with our human team about your account or order.",
    };
  if (humanSupport(q))
    return {
      label: "Contact Octalve",
      url: "https://octalve.com/contact",
      description: "Connect with our human team.",
    };
  if (!top) return null;
  if (top.id === "workspace")
    return {
      label: "Open Workspace",
      url: top.url,
      description: "Access your client project portal.",
    };
  return {
    label:
      top.kind === "leadership"
        ? "View leadership profile"
        : top.kind === "portfolio"
          ? "View portfolio"
          : top.kind === "package"
            ? "View published package"
            : top.kind === "product"
              ? "Visit Vault shop"
              : "Learn more",
    url: top.url,
    description: top.title,
  };
}

/** Only handle unambiguous first-party facts locally; complex or comparative turns use the model. */
export function directPublicAnswer(
  query: string,
  docs: readonly PublicDocument[],
): string | null {
  const q = normalize(query);
  if (supportPrivate(q))
    return projectSupport(q)
      ? "I can help you find the right place, but I cannot access or verify your private project or its payments in this public chat. Please sign in to [Octalve Workspace](https://workspace.octalve.com) or [contact our team](https://octalve.com/contact). Don't share passwords, OTPs or payment card details here."
      : "I cannot verify private accounts, orders, invoices or payments in this public chat. Please [contact our team](https://octalve.com/contact); for project-related enquiries, sign in to [Octalve Workspace](https://workspace.octalve.com). Don't share passwords, OTPs or payment card details here.";
  if (
    /^(who (is|founded) (the )?(octalve|founder of octalve|octalve founder|ceo of octalve|octalve ceo)|who founded octalve|who is the founder|who is the ceo|octalve founder|octalve ceo)$/.test(
      q,
    )
  ) {
    const founder = PUBLIC_KNOWLEDGE.find(
      (d) => d.id === FOUNDER_KNOWLEDGE_ID,
    )!;
    return `${founder.text}\n\n[Read his official leadership profile](${founder.url}).`;
  }
  if (
    /^(what (is|does) (octalve )?workspace( do)?|octalve workspace|client portal|what is (the )?client portal)$/.test(
      q,
    )
  ) {
    return "Octalve Workspace is our client project management portal, built for communication, payment control, project approvals and delivery from request to completion. It is separate from Octalve Node, which is the planned physical workspace.\n\n[Open Octalve Workspace](https://workspace.octalve.com). Sign in to see your own project information.";
  }
  if (
    /^(how (do|can) i contact octalve|contact octalve|octalve contact|what is (octalve s|your|the) (phone number|email address|contact number|office address)|where is octalve located)$/.test(
      q,
    )
  ) {
    return "You can reach Octalve Nigeria at **+234 807 345 9090** or **info@octalve.com**. Our published UK contact is **+44 7413 753552** or **uk@octalve.com**. The published office address is Anafaraa Plaza, Behind MIB, 1st Avenue, Gwarimpa, Abuja.\n\n[Contact the Octalve team](https://octalve.com/contact).";
  }
  const catalogueQuery =
    /^(compare|list|show|tell me about|what are) (all |the )?(octalve )?(lab )?(website|branding) (packages|plans)( and (their )?(published )?(prices|costs|features|details))?$/.exec(
      q,
    );
  const modelQuery =
    /^(compare|list|show|what are) (all |the )?(octalve )?(leap|suite) (packages|plans)( and (their )?(published )?(prices|costs|features|details))?$/.exec(
      q,
    );
  const catalogueModel = catalogueQuery ? "lab" : modelQuery?.[4];
  if (catalogueModel) {
    const group = catalogueQuery?.[5];
    const entries = PUBLIC_KNOWLEDGE.filter(
      (d) =>
        d.kind === "package" &&
        d.model === catalogueModel &&
        d.price &&
        (!group || normalize(d.title).includes(group)),
    );
    if (entries.length) {
      const lines = entries.map((d) =>
        [
          `**${d.title} — ${d.price}**`,
          d.summary,
          d.turnaround ? `Typical turnaround: ${d.turnaround}.` : "",
          d.highlights?.length ? `Highlights: ${d.highlights.join("; ")}.` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      );
      return [
        `Here are the published Octalve ${catalogueModel[0].toUpperCase() + catalogueModel.slice(1)} ${group ? group + " " : ""}packages:`,
        ...lines,
        `[View the official packages](${entries[0].url}) to confirm current terms and the full scope before ordering.`,
      ].join("\n\n");
    }
  }
  const named = docs.filter(
    (d) =>
      d.price &&
      d.aliases.some((a) => {
        const alias = normalize(a);
        return (
          alias.split(" ").length >= 2 &&
          [
            `how much is ${alias}`,
            `how much is the ${alias}`,
            `how much does ${alias} cost`,
            `how much does the ${alias} cost`,
            `price of ${alias}`,
            `price of the ${alias}`,
            `${alias} price`,
            `${alias} cost`,
            `what is the price of ${alias}`,
            `what is the price of the ${alias}`,
            `how much is ${d.model} ${alias}`,
            `how much is octalve ${d.model} ${alias}`,
          ].includes(q)
        );
      }),
  );
  if (named.length !== 1) return null;
  const doc = named[0];
  return `The published price for **${doc.title}** is **${doc.price}**.\n\n[View the official ${doc.kind === "product" ? "shop" : "package page"}](${doc.url}) to confirm current terms before ordering.`;
}
