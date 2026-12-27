import { computed, shallowRef, ref, triggerRef } from "vue";
import type { AppBoard, AppCard, OfficeApp } from "office-ext-sdk";
import type { Words } from "./i18n";
import { answerOf, isAnswered, listsOf, pageOf, undoOf } from "./questions";

type Say = (sentence: string, undo?: () => void) => void;
type News = Parameters<Parameters<OfficeApp["onCards"]>[0]>[0];

/** What became of an answer: taken when somebody else gave one first. */
export type Outcome = "done" | "taken" | { failed: string };

/** The questions of the team, live, and how one is answered. */
export function useQuestions(app: OfficeApp, w: Words, say: Say) {
  const board = shallowRef<AppBoard>();
  const cards = shallowRef(new Map<string, AppCard>());
  const failed = ref("");

  /** News that come while the board is read are newer than what it answers. */
  let early: News | null = null;
  const stop = app.onCards((news) =>
    early ? early.push(...news) : take(news),
  );

  function take(news: News) {
    for (const c of news) {
      const held = cards.value.get(c.id);
      if (!("deleted" in c) && held && held.version > c.version) continue;
      cards.value.delete(c.id);
      // The last changed first, as the board gives them.
      if (!("deleted" in c)) cards.value = new Map([[c.id, c], ...cards.value]);
    }
    triggerRef(cards);
  }

  async function load() {
    failed.value = "";
    early = [];
    try {
      const read = await app.board();
      cards.value = new Map(read.cards.map((c) => [c.id, c]));
      board.value = read;
    } catch (e) {
      failed.value = (e as Error).message || w.failed;
    }
    const news = early;
    early = null;
    if (news.length) take(news);
  }

  const lists = computed(() =>
    listsOf(cards.value.values(), app.context.me.userId),
  );

  /** Answers it with a page or without one, unless somebody did. A card that
   * only moved, or got an owner, meanwhile is answered all the same. */
  async function answer(
    asked: AppCard,
    page: string | null,
    done: string,
  ): Promise<Outcome> {
    let card = cards.value.get(asked.id) ?? asked;
    for (let again = true; ; again = false) {
      if (isAnswered(card) || pageOf(card) !== pageOf(asked)) return "taken";
      try {
        const [now] = await app.changeCards([answerOf(card, page)]);
        if (now?.card) take([now.card]);
        if (now?.card && !now.code) {
          const [before, after] = [card, now.card];
          say(done, () => void undo(before, after, page));
          return "done";
        }
        if (now?.code !== "changed_since" || !now.card || !again)
          return { failed: now?.message ?? w.failed };
        card = now.card;
      } catch (e) {
        return { failed: (e as Error).message || w.failed };
      }
    }
  }

  async function undo(before: AppCard, after: AppCard, page: string | null) {
    try {
      const [now] = await app.changeCards([undoOf(before, after, page)]);
      if (now?.card) take([now.card]);
      if (now?.code) say(now.message ?? w.failed);
      else say(page ? w.undonePage : w.undone);
    } catch (e) {
      say((e as Error).message || w.failed);
    }
  }

  return { board, cards, lists, failed, load, stop, answer };
}

export type Questions = ReturnType<typeof useQuestions>;
