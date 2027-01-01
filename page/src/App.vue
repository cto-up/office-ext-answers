<script setup lang="ts">
import type { OfficeApp } from "office-ext-sdk";
import type { ListItem, OfficeToast } from "office-ext-sdk/parts";
import {
  computed,
  onBeforeUnmount,
  reactive,
  ref,
  useTemplateRef,
  watch,
} from "vue";
import AskBox from "./AskBox.vue";
import { wordsFor } from "./i18n";
import { ASK, pathOf, placeOf, type Place } from "./place";
import QuestionView, { type Work } from "./QuestionView.vue";
import { askersOf, isAnswered, nameOf, ROWS, TABS } from "./questions";
import { useQuestions } from "./useQuestions";

const props = defineProps<{ app: OfficeApp }>();
const { locale, me } = props.app.context;
const w = wordsFor(locale);

const toast = useTemplateRef<OfficeToast>("toast");
const say = (sentence: string, undo?: () => void) =>
  toast.value?.show(sentence, undo);
const { board, cards, lists, failed, load, stop, answer } = useQuestions(
  props.app,
  w,
  say,
);
void load();

const path = props.app.context.page?.path ?? "";
const place = ref<Place>(placeOf(path));
/** /question opened the page: the cursor goes where a question is written. */
const asking = ref(path === ASK);
const box = useTemplateRef<InstanceType<typeof AskBox>>("box");
watch(
  [asking, box],
  () => {
    if (!asking.value || !box.value) return;
    asking.value = false;
    box.value.focus();
  },
  { flush: "post" },
);
const stopPlace = props.app.onNavigate((path) => {
  place.value = placeOf(path);
  asking.value = path === ASK;
});
function go(to: Partial<Place>) {
  place.value = { ...place.value, ...to };
  props.app.navigate(pathOf(place.value));
}
onBeforeUnmount(() => {
  stopPlace();
  stop();
});

const rows = ref(ROWS);
watch(
  () => place.value.tab,
  () => (rows.value = ROWS),
);
const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
const all = computed(() => lists.value[place.value.tab]);
const items = computed<ListItem[]>(() =>
  all.value.slice(0, rows.value).map((c) => {
    const people = board.value!.people;
    const by = askersOf(c)
      .filter((id) => id !== me.userId)
      .flatMap((id) => nameOf(id, people, w.left) ?? []);
    const done = isAnswered(c);
    return {
      id: c.id,
      title: c.title,
      text: [
        by.length ? w.askedBy(by.join(", ")) : "",
        c.ownerName && !done ? w.has(c.ownerName) : "",
      ]
        .filter(Boolean)
        .join(" · "),
      note: !done
        ? place.value.tab === "yours"
          ? w.waits
          : ""
        : place.value.tab === "answered" && c.doneAt
          ? day.format(new Date(c.doneAt))
          : w.answered,
    };
  }),
);
const empty = computed(() =>
  board.value?.canChange ? w.empty[place.value.tab] : w.emptyRead,
);
const open = computed(() => cards.value.get(place.value.id));

/** What they wrote, by question: another one opened meanwhile loses nothing. */
const works = reactive(new Map<string, Work>());
const workOf = (id: string) => works.get(id) ?? { text: "" };
function keep(id: string, work: Work) {
  if (work.text || work.page) works.set(id, work);
  else works.delete(id);
}
watch(
  () => works.size > 0,
  (on) => props.app.setUnsaved(on),
);

function asked() {
  go({ tab: "yours", id: "" });
  say(w.asked);
}
</script>

<template>
  <main :aria-busy="!board && !failed" :class="{ reading: place.id }">
    <div class="top">
      <h1>{{ w.title }}</h1>
      <p v-if="failed" role="alert" class="alert">
        {{ failed }}
        <office-button @click="load">{{ w.retry }}</office-button>
      </p>
      <p v-else-if="!board" class="muted" role="status">{{ w.loading }}</p>
      <AskBox
        v-else
        ref="box"
        :app="app"
        :can-change="board.canChange"
        :w="w"
        @asked="asked"
      />
    </div>
    <office-split
      v-if="board"
      :open="!!place.id"
      :text-none="w.none"
      :text-list="w.lists"
      :text-detail="w.question"
      @back="go({ id: '' })"
    >
      <div slot="list">
        <div class="tabs" role="group" :aria-label="w.lists">
          <button
            v-for="tab in TABS"
            :key="tab"
            type="button"
            :aria-pressed="tab === place.tab"
            @click="go({ tab, id: '' })"
          >
            {{ w.tab[tab] }}
            <span class="count">{{ lists[tab].length }}</span>
          </button>
        </div>
        <p v-if="board.truncated" class="muted small note">{{ w.truncated }}</p>
        <office-list
          pick
          :label="w.list[place.tab]"
          :items="items"
          :state="all.length > rows ? 'more' : ''"
          :picked="place.id"
          :text-empty="empty"
          @pick="go({ id: $event.detail.id })"
          @more="rows += ROWS"
        />
      </div>
      <QuestionView
        v-if="open"
        :key="open.id"
        :app="app"
        :card="open"
        :board="board"
        :answer="answer"
        :work="workOf(open.id)"
        :keep="keep"
        :w="w"
      />
      <p v-else-if="place.id" role="status">{{ w.gone }}</p>
    </office-split>
    <office-toast ref="toast" />
  </main>
</template>
