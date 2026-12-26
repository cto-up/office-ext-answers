import type { AppBoard, AppCard } from "office-app-sdk";
import { ASKED_BY, TYPE } from "../page/src/questions";

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

let count = 0;
export function card(over: Partial<AppCard> = {}): AppCard {
  return {
    id: uuid(++count),
    title: `Card ${count}`,
    ownerId: null,
    ownerName: null,
    status: "TODO",
    columnId: "todo",
    dueOn: null,
    tags: [],
    type: null,
    fields: {},
    version: 1,
    doneAt: null,
    waitsOn: [],
    neededBy: [],
    ...over,
  };
}

export const question = (
  title: string,
  by: string,
  over: Partial<AppCard> = {},
) =>
  card({
    title,
    type: TYPE,
    ...over,
    fields: { [ASKED_BY]: [by], ...over.fields },
  });
export const done = (doneAt = "2027-02-01T10:00:00Z") => ({
  status: "DONE",
  columnId: "done",
  doneAt,
});

export const board = (
  cards: AppCard[],
  over: Partial<AppBoard> = {},
): AppBoard => ({
  columns: [
    { id: "todo", name: "To do", kind: "TODO", position: 1 },
    { id: "doing", name: "In progress", kind: "IN_PROGRESS", position: 2 },
    { id: "done", name: "Done", kind: "DONE", position: 3 },
  ],
  types: [],
  fields: [],
  people: [
    { id: "ana", name: "Ana Lopez" },
    { id: "ben", name: "Ben Okafor" },
  ],
  cards,
  canChange: true,
  truncated: false,
  ...over,
});
