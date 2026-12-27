import type { AppBoard, AppCard, AppCardChange } from "office-ext-sdk";

export const TYPE = "ctoup_answers_question";
export const ASKED_BY = "ctoup_answers_asked_by";
export const PAGE = "ctoup_answers_page";

/** Office's own limits: a question to Ask, and the title of a card. */
export const MAX_QUESTION = 300;
export const MAX_TITLE = 200;
export const MAX_ANSWER = 100_000;
/** How many rows a list shows, and adds. */
export const ROWS = 50;

export const TABS = ["waiting", "yours", "answered"] as const;
export type Tab = (typeof TABS)[number];

export const isAnswered = (card: AppCard) => card.status === "DONE";
export const askersOf = (card: AppCard): string[] => {
  const ids = card.fields[ASKED_BY];
  return Array.isArray(ids) ? ids : [];
};
export const pageOf = (card: AppCard) =>
  (card.fields[PAGE] as string | undefined) ?? null;

/** The three lists, the last changed first; the answers, the last given. */
export function listsOf(
  cards: Iterable<AppCard>,
  me: string,
): Record<Tab, AppCard[]> {
  const all = [...cards].filter((c) => c.type === TYPE);
  return {
    waiting: all.filter((c) => !isAnswered(c)),
    yours: all.filter((c) => askersOf(c).includes(me)),
    answered: all
      .filter(isAnswered)
      .sort((a, b) => (b.doneAt ?? "").localeCompare(a.doneAt ?? "")),
  };
}

/** Who a card names: null when the page is not told who is in the team. */
export function nameOf(
  id: string,
  people: AppBoard["people"],
  left: string,
): string | null {
  if (!people.length) return null;
  return people.find((p) => p.id === id)?.name ?? left;
}

/** The card of a question. One longer than a title keeps its words in the text. */
export function cardOf(question: string, me: string) {
  const chars = [...question];
  const long = chars.length > MAX_TITLE;
  return {
    title: long
      ? chars
          .slice(0, MAX_TITLE - 1)
          .join("")
          .trimEnd() + "…"
      : question,
    ...(long && { text: question }),
    ownerId: null,
    type: TYPE,
    fields: { [ASKED_BY]: [me] },
  };
}

const PAGE_ADDRESS =
  /^(?:https?:\/\/[^\s/]+)?\/kb\/p\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:[/?#]\S*)?$/i;

/** The page whose address somebody pasted, or null. */
export const pageIn = (address: string): string | null =>
  PAGE_ADDRESS.exec(address.trim())?.[1]?.toLowerCase() ?? null;

/** Answers a question, with a page or without one, only if nobody did. */
export const answerOf = (
  card: AppCard,
  page: string | null,
): AppCardChange => ({
  id: card.id,
  was: {
    status: card.status,
    ...(page && { fields: { [PAGE]: pageOf(card) } }),
  },
  set: { status: "DONE", ...(page && { fields: { [PAGE]: page } }) },
});

/** The way back, from the card as it was answered: its column, its page. */
export const undoOf = (
  before: AppCard,
  after: AppCard,
  page: string | null,
): AppCardChange => ({
  id: before.id,
  was: {
    columnId: after.columnId,
    ...(page && { fields: { [PAGE]: page } }),
  },
  set: {
    columnId: before.columnId,
    ...(page && { fields: { [PAGE]: pageOf(before) } }),
  },
});
