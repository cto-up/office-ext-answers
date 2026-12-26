import { describe, expect, it } from "vitest";
import { pathOf, placeOf } from "../page/src/place";
import {
  answerOf,
  cardOf,
  listsOf,
  nameOf,
  PAGE,
  pageIn,
  undoOf,
} from "../page/src/questions";
import { card, done, question } from "./board";

const ID = "3f2a1b4c-0000-4000-8000-000000000001";

describe("the lists", () => {
  it("hold the questions alone, and mine in every state", () => {
    const old = question("Old", "ben", done("2027-01-01T10:00:00Z"));
    const recent = question("Recent", "ana", done("2027-02-01T10:00:00Z"));
    const open = question("Open", "ana");
    const lists = listsOf([card(), old, open, recent], "ana");
    expect(lists.waiting).toEqual([open]);
    expect(lists.yours).toEqual([open, recent]);
    expect(lists.answered).toEqual([recent, old]);
  });

  it("name who asked, who left, and nobody when Office does not say", () => {
    const people = [{ id: "ana", name: "Ana" }];
    expect(nameOf("ana", people, "left")).toBe("Ana");
    expect(nameOf("cy", people, "left")).toBe("left");
    expect(nameOf("ana", [], "left")).toBeNull();
  });
});

describe("a question for the team", () => {
  it("is a card with an owner to choose", () => {
    expect(cardOf("How long do we refund?", "ana")).toEqual({
      title: "How long do we refund?",
      ownerId: null,
      type: "ctoup_answers_question",
      fields: { ctoup_answers_asked_by: ["ana"] },
    });
  });

  it("keeps all its words when they are more than a title holds", () => {
    expect(cardOf("é".repeat(200), "ana").text).toBeUndefined();
    const long = cardOf("é".repeat(201), "ana");
    expect([...long.title]).toHaveLength(200);
    expect(long.title.endsWith("…")).toBe(true);
    expect(long.text).toBe("é".repeat(201));
  });
});

it("finds the page in an address, and in nothing else", () => {
  for (const good of [
    `https://acme.office.example/kb/p/${ID}`,
    ` http://localhost:5173/kb/p/${ID.toUpperCase()}?edit=1 `,
    `/kb/p/${ID}#refunds`,
  ])
    expect(pageIn(good)).toBe(ID);
  for (const bad of [
    "",
    "refunds",
    `https://acme.office.example/kb/p/${ID}0`,
    `https://acme.office.example/meetings/${ID}`,
    `see https://acme.office.example/kb/p/${ID}`,
  ])
    expect(pageIn(bad)).toBeNull();
});

it("says what each value was, there and back", () => {
  const before = question("Q", "ana", { columnId: "doing", status: "REVIEW" });
  expect(answerOf(before, ID)).toEqual({
    id: before.id,
    was: { status: "REVIEW", fields: { [PAGE]: null } },
    set: { status: "DONE", fields: { [PAGE]: ID } },
  });
  expect(answerOf(before, null).set).toEqual({ status: "DONE" });
  const after = { ...before, ...done() };
  expect(undoOf(before, after, ID)).toEqual({
    id: before.id,
    was: { columnId: "done", fields: { [PAGE]: ID } },
    set: { columnId: "doing", fields: { [PAGE]: null } },
  });
});

it("keeps the list and the question in the address", () => {
  for (const place of [
    { tab: "yours" as const, id: ID },
    { tab: "answered" as const, id: "" },
  ])
    expect(placeOf(pathOf(place))).toEqual(place);
  expect(placeOf("")).toEqual({ tab: "waiting", id: "" });
  expect(placeOf("other/x")).toEqual({ tab: "waiting", id: "" });
});
