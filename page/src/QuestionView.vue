<script setup lang="ts">
import type { AppBoard, AppCard, OfficeApp } from "office-ext-sdk";
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import type { Words } from "./i18n";
import { markdownOf } from "./markdown";
import {
  askersOf,
  isAnswered,
  MAX_ANSWER,
  nameOf,
  pageIn,
  pageOf,
} from "./questions";
import type { Outcome, Questions } from "./useQuestions";

/** What a person did for a question and is not on its card yet. */
export interface Work {
  text: string;
  /** The page they made, while the card does not link to it. */
  page?: { id: string; title: string };
}
const props = defineProps<{
  app: OfficeApp;
  card: AppCard;
  board: AppBoard;
  answer: Questions["answer"];
  work: Work;
  keep: (id: string, work: Work) => void;
  w: Words;
}>();

const text = computed({
  get: () => props.work.text,
  set: (text) => props.keep(props.card.id, { ...props.work, text }),
});

const { userId: me } = props.app.context.me;
const answered = computed(() => isAnswered(props.card));
const askers = computed(() =>
  askersOf(props.card).flatMap((id) =>
    id === me
      ? [props.w.you]
      : (nameOf(id, props.board.people, props.w.left) ?? []),
  ),
);
const owner = computed(
  () =>
    props.card.ownerName ??
    (props.card.ownerId &&
      nameOf(props.card.ownerId, props.board.people, props.w.left)),
);
const written = computed(() => markdownOf(text.value) !== "");

const heading = useTemplateRef<HTMLElement>("heading");
const why = ref("");
const busy = ref(false);
const address = ref("");
const wrong = ref("");
const linking = ref(false);
/** The title of the page they made last. */
const made = ref("");
watch(address, () => (wrong.value = ""));

const forWhom = () => {
  const others = askersOf(props.card).filter((id) => id !== me);
  const name = others[0] && nameOf(others[0], props.board.people, "");
  return name ? props.w.doneFor(name) : props.w.done;
};

/** Only one at a time, and what goes wrong is said where they look. */
async function run(what: () => Promise<Outcome | void>, taken: () => string) {
  if (busy.value) return;
  busy.value = true;
  why.value = "";
  try {
    const became = await what();
    if (became === "taken") why.value = taken();
    else if (became && became !== "done") why.value = became.failed;
    if (!became) return;
    // What they pressed is gone with the answer.
    await nextTick();
    if (answered.value) heading.value?.focus();
  } catch (e) {
    if ((e as { code?: string }).code !== "cancelled")
      why.value = (e as Error).message;
  } finally {
    busy.value = false;
  }
}

/** Office asks where the page goes and says who reads it; then the card links
 * to it. A page already made is linked, never made twice. */
const save = () =>
  run(
    async () => {
      const { card, keep } = props;
      const markdown = markdownOf(text.value);
      const page =
        props.work.page ??
        (await props.app.action<{ id: string; title: string }>("pages.create", {
          title: card.title,
          markdown,
        }));
      keep(card.id, { text: text.value, page });
      const became = await props.answer(card, page.id, forWhom());
      made.value = page.title;
      if (typeof became === "object")
        return { failed: `${became.failed} ${props.w.notLinked(page.title)}` };
      keep(card.id, { text: "" });
      return became;
    },
    () => props.w.meanwhilePage(made.value),
  );

const taken = () => (written.value ? props.w.meanwhile : props.w.meanwhileNone);
function link() {
  const page = pageIn(address.value);
  if (!page) return void (wrong.value = props.w.notAPage);
  void run(() => props.answer(props.card, page, forWhom()), taken);
}
const close = () => run(() => props.answer(props.card, null, forWhom()), taken);

const open = () =>
  props.app
    .openCard(props.card.id)
    .catch((e: Error) => (why.value = e.message));
</script>

<template>
  <article>
    <header>
      <h2 ref="heading" tabindex="-1" dir="auto">{{ card.title }}</h2>
      <p class="muted">
        <span class="state" :class="{ answered }">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="answered" d="M5 12.5l4.5 4.5L19 7.5" />
            <path v-else d="M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18" />
          </svg>
          {{ answered ? w.answered : w.waits }}
        </span>
        <span v-if="askers.length">{{ w.askedBy(askers.join(", ")) }}</span>
        <span v-if="owner && !answered">{{ w.has(owner) }}</span>
      </p>
    </header>

    <p v-if="why" role="alert" class="alert">{{ why }}</p>

    <template v-if="answered">
      <template v-if="pageOf(card)">
        <p>{{ w.withPage }}</p>
        <p class="muted small">{{ w.mayNot }}</p>
      </template>
      <p v-else>{{ w.withoutPage }}</p>
    </template>
    <p v-else-if="!board.canChange" class="muted">{{ w.toAnswer }}</p>

    <div class="line">
      <office-button :look="answered ? 'primary' : undefined" @click="open">{{
        w.openCard
      }}</office-button>
      <span v-if="!answered" class="muted small">{{ w.openCardHint }}</span>
    </div>

    <section v-if="answered && written" class="work">
      <office-editor v-model="text" :label="w.kept" />
      <div class="line">
        <office-button @click="text = ''">{{ w.discard }}</office-button>
      </div>
    </section>

    <template v-else-if="!answered && board.canChange">
      <section class="work">
        <office-editor
          v-if="!work.page"
          v-model="text"
          :label="w.answer"
          :hint="w.answerHint"
          :max="MAX_ANSWER"
        />
        <div class="line">
          <office-button
            look="primary"
            :disabled="(!written && !work.page) || undefined"
            @click="save"
            >{{
              busy ? w.saving : work.page ? w.linkAgain : w.save
            }}</office-button
          >
        </div>
      </section>
      <section class="ways">
        <office-button
          look="quiet"
          :aria-expanded="linking"
          @click="linking = !linking"
          >{{ w.existing }}</office-button
        >
        <div v-if="linking" class="line">
          <office-field
            v-model="address"
            :label="w.address"
            :hint="w.addressHint"
            :error="wrong"
            type="url"
            @keydown.enter="!$event.isComposing && link()"
          />
          <office-button @click="link">{{ w.link }}</office-button>
        </div>
        <div>
          <office-button look="quiet" @click="close">{{
            w.noPage
          }}</office-button>
          <p class="muted small">{{ w.noPageHint }}</p>
        </div>
      </section>
    </template>
  </article>
</template>
