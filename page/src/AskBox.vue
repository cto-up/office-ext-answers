<script setup lang="ts">
import type { OfficeApp } from "office-ext-sdk";
import type { OfficeField } from "office-ext-sdk/parts";
import { computed, ref, useTemplateRef } from "vue";
import type { Words } from "./i18n";
import { cardOf, MAX_QUESTION } from "./questions";

const props = defineProps<{ app: OfficeApp; canChange: boolean; w: Words }>();
const emit = defineEmits<{ asked: [] }>();

const field = useTemplateRef<OfficeField>("field");
const text = ref("");
/** What was asked last, and what came of it. */
const last = ref<{ question: string; says: string; answered?: boolean }>();
const busy = ref(false);

const question = computed(() => text.value.trim());
const tooLong = computed(() => [...question.value].length > MAX_QUESTION);
const cancelled = (e: unknown) => (e as { code?: string }).code === "cancelled";

async function ask() {
  if (busy.value || tooLong.value) return;
  if (!question.value) return field.value?.focus();
  const asked = question.value;
  busy.value = true;
  last.value = undefined;
  try {
    const { answered } = await props.app.ask(asked);
    last.value = {
      question: asked,
      says: answered ? props.w.helped : props.w.noAnswer,
      answered,
    };
  } catch (e) {
    last.value = {
      question: asked,
      says: cancelled(e)
        ? props.w.closed
        : props.w.cannot((e as Error).message),
    };
  } finally {
    busy.value = false;
  }
}

defineExpose({ focus: () => field.value?.focus() });

function clear() {
  last.value = undefined;
  text.value = "";
  field.value?.focus();
}

/** Office's form shows the card: they change it, choose who owns it, or not. */
async function askTeam() {
  if (busy.value) return;
  busy.value = true;
  try {
    await props.app.action("cards.create", {
      cards: [cardOf(last.value!.question, props.app.context.me.userId)],
    });
    clear();
    emit("asked");
  } catch (e) {
    if (!cancelled(e)) last.value!.says = (e as Error).message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="ask">
    <div class="line">
      <office-field
        ref="field"
        v-model="text"
        :label="w.ask"
        :hint="w.askHint"
        :max="MAX_QUESTION"
        @keydown.enter="!$event.isComposing && ask()"
      />
      <office-button look="primary" @click="ask">{{
        w.askButton
      }}</office-button>
    </div>
    <div class="after" role="status">
      <p v-if="busy && !last" class="muted">{{ w.asking }}</p>
      <p v-else-if="last">
        {{ last.says }}<template v-if="!canChange"> {{ w.boardOnly }}</template>
      </p>
    </div>
    <div v-if="last" class="line">
      <office-button
        v-if="canChange"
        :look="last.answered ? undefined : 'primary'"
        @click="askTeam"
        >{{ w.askTeam }}</office-button
      >
      <office-button v-if="last.answered" look="quiet" @click="clear">{{
        w.enough
      }}</office-button>
    </div>
  </section>
</template>
