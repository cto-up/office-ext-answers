import AxeBuilder from "@axe-core/playwright";
import { expect, test, type FrameLocator, type Page } from "@playwright/test";
import { board, card, done, question } from "../board";
import { openOffice } from "./office";

const PAGE_ID = "3f2a1b4c-0000-4000-8000-000000000001";
const both = [{ id: "ana" }, { id: "ben" }];
const list = (f: FrameLocator, name: string) =>
  f.getByRole("listbox", { name });
const tab = (f: FrameLocator, name: string) =>
  f.getByRole("group", { name: "Questions" }).getByRole("button", { name });
const button = (f: FrameLocator, name: string) =>
  f.getByRole("button", { name, exact: true });
const said = (f: FrameLocator, text: string | RegExp) =>
  f.getByRole("status").filter({ hasText: text });
const alert = (f: FrameLocator) =>
  f.getByRole("alert").filter({ hasText: /\S/ });
const answerBox = (f: FrameLocator) =>
  f.getByRole("textbox", { name: "Your answer" });
const calls = (page: Page, method: string) =>
  page.evaluate(
    (m) => window.office.calls.filter((c) => c.method === m),
    method,
  );

test.describe("two people", () => {
  test.use({ viewport: { width: 1280, height: 1600 } });

  test("from a question to a page that Ask finds", async ({ page }) => {
    const { ana, ben } = await openOffice(page, board([card()]), both);
    await expect(
      ana!.getByText("No question waits for an answer"),
    ).toBeVisible();

    const field = ana!.getByRole("textbox", {
      name: "What do you want to know?",
    });
    await field.fill("How long do we refund?");
    await field.press("Enter");
    await expect(said(ana!, "Office found no answer")).toBeVisible();
    await button(ana!, "Ask the team").click();
    await expect(
      said(ana!, "Your question is on the team's board"),
    ).toBeVisible();
    await expect(list(ana!, "Yours")).toContainText("How long do we refund?");
    await expect(field).toHaveValue("");
    expect((await calls(page, "action"))[0]!.params.args.cards).toEqual([
      {
        title: "How long do we refund?",
        ownerId: null,
        type: "ctoup_answers_question",
        fields: { ctoup_answers_asked_by: ["ana"] },
      },
    ]);

    // Ben sees it come, and answers.
    await list(ben!, "Waiting for an answer")
      .getByRole("option", {
        name: /How long do we refund.*Asked by Ana Lopez/,
      })
      .click();
    await expect(button(ben!, "Save as a page")).toBeDisabled();
    await answerBox(ben!).click();
    await page.keyboard.type("Within 14 days.");
    await expect
      .poll(() => page.evaluate(() => window.office.unsaved.ben))
      .toBe(true);
    await button(ben!, "Save as a page").click();
    await expect(
      said(ben!, "Answered. Ana Lopez finds it under Yours."),
    ).toBeVisible();
    await expect(ben!.getByText("The answer is a page")).toBeVisible();
    await expect(
      ben!.getByRole("heading", { name: "How long do we refund?" }),
    ).toBeFocused();
    expect(await page.evaluate(() => window.office.pages[0])).toMatchObject({
      title: "How long do we refund?",
      markdown: "Within 14 days.",
    });
    expect(
      await page.evaluate(() => [...window.office.cards.values()].at(-1)),
    ).toMatchObject({
      status: "DONE",
      fields: {
        ctoup_answers_asked_by: ["ana"],
        ctoup_answers_page: expect.any(String),
      },
    });
    await expect
      .poll(() => page.evaluate(() => window.office.unsaved.ben))
      .toBe(false);

    // Ana sees it without a refresh, and the next one to ask is answered.
    await expect(list(ana!, "Yours")).toContainText("Answered");
    await list(ana!, "Yours").getByRole("option").click();
    await button(ana!, "Open the card").click();
    await expect.poll(() => calls(page, "openCard")).toHaveLength(1);
    await field.fill("When do we refund a customer?");
    await button(ana!, "Ask").click();
    await expect(said(ana!, "Did the answer help?")).toBeVisible();
    await button(ana!, "It helped").click();
    await expect(field).toBeFocused();
  });

  test("a page that answers it already is linked, and Undo asks again", async ({
    page,
  }) => {
    const q = question("Where is the VPN guide?", "ana", {
      columnId: "doing",
      status: "IN_PROGRESS",
    });
    const { ana, ben } = await openOffice(page, board([q]), [
      both[0]!,
      { id: "ben", path: `waiting/${q.id}` },
    ]);
    await button(ben!, "A page answers it already").click();
    const address = ben!.getByRole("textbox", { name: "Address of the page" });
    await address.fill("the wiki");
    await button(ben!, "Link this page").click();
    await expect(ben!.getByText("This is not the address")).toBeVisible();
    await address.fill(`https://acme.test/kb/p/${PAGE_ID}`);
    await address.press("Enter");
    await expect(tab(ana!, "Answered")).toContainText("1");
    const held = () =>
      page.evaluate((id) => window.office.cards.get(id)!, q.id);
    expect((await held()).fields.ctoup_answers_page).toBe(PAGE_ID);

    await button(ben!, "Undo").click();
    await expect(said(ben!, "The page stays in its notebook")).toBeVisible();
    expect(await held()).toMatchObject({
      columnId: "doing",
      status: "IN_PROGRESS",
      fields: { ctoup_answers_asked_by: ["ana"] },
    });
    expect((await held()).fields).not.toHaveProperty("ctoup_answers_page");
  });

  test("two who answer at once: the second is told, and loses no word", async ({
    page,
  }) => {
    const q = question("Who signs the lease?", "cy");
    const at = { path: `waiting/${q.id}` };
    const { ana, ben } = await openOffice(
      page,
      board([q]),
      both.map((p) => ({ ...p, ...at })),
    );
    await expect(
      ana!.getByText("Asked by somebody who left").last(),
    ).toBeVisible();
    for (const [f, text] of [
      [ana!, "Dana does."],
      [ben!, "Ask Dana."],
    ] as const) {
      await answerBox(f).click();
      await page.keyboard.type(text);
    }
    await button(ana!, "Save as a page").click();
    const kept = ben!.getByRole("textbox", { name: "Your text, not saved" });
    await expect(kept).toContainText("Ask Dana.");
    await expect(button(ben!, "Save as a page")).toHaveCount(0);
    await button(ben!, "Remove my text").click();
    await expect(kept).toHaveCount(0);
  });

  test("answered while Office asked where the page goes: the page is kept, not linked", async ({
    page,
  }) => {
    const q = question("Who signs the lease?", "ana");
    const { ben } = await openOffice(page, board([q]), [
      { id: "ben", path: `waiting/${q.id}` },
    ]);
    await answerBox(ben!).click();
    await page.keyboard.type("Dana does.");
    // Somebody is first, and the news of it did not come yet.
    await page.evaluate((id) => {
      const c = window.office.cards.get(id)!;
      window.office.cards.set(id, {
        ...c,
        status: "DONE",
        columnId: "done",
        version: c.version + 1,
      });
    }, q.id);
    await button(ben!, "Save as a page").click();
    await expect(alert(ben!)).toContainText(
      "Your page “Who signs the lease?” is in its notebook",
    );
    expect(await page.evaluate(() => window.office.pages.length)).toBe(1);
    await expect(
      ben!.getByText("It was answered without a page"),
    ).toBeVisible();
  });

  test("a card that only moved meanwhile is answered all the same", async ({
    page,
  }) => {
    const q = question("Who signs the lease?", "ana");
    const { ben } = await openOffice(page, board([q]), [
      { id: "ben", path: `waiting/${q.id}` },
    ]);
    await expect(answerBox(ben!)).toBeVisible();
    await page.evaluate((id) => {
      const c = window.office.cards.get(id)!;
      window.office.cards.set(id, {
        ...c,
        status: "IN_PROGRESS",
        columnId: "doing",
        version: c.version + 1,
      });
    }, q.id);
    await button(ben!, "Mark as answered, without a page").click();
    await expect(said(ben!, "Answered. Ana Lopez")).toBeVisible();
  });

  test("a page is made once, even when the card could not be changed", async ({
    page,
  }) => {
    const q = question("Who signs the lease?", "ana");
    const { ben } = await openOffice(page, board([q]), [
      { id: "ben", path: `waiting/${q.id}` },
    ]);
    await answerBox(ben!).click();
    await page.keyboard.type("Dana does.");
    await page.evaluate(() => {
      window.office.says = {
        "pages.create": { code: "cancelled", message: "No." },
        changeCards: { code: "offline", message: "Office did not answer." },
      };
    });
    await button(ben!, "Save as a page").click();
    await expect(button(ben!, "Save as a page")).toBeVisible();
    await expect(alert(ben!)).toHaveCount(0);
    await expect(answerBox(ben!)).toContainText("Dana does.");

    await button(ben!, "Save as a page").click();
    await expect(alert(ben!)).toContainText(
      "Office did not answer. Your page “Who signs the lease?” is made",
    );
    await button(ben!, "Link it again").click();
    await expect(said(ben!, "Answered. Ana Lopez")).toBeVisible();
    expect(await page.evaluate(() => window.office.pages.length)).toBe(1);
  });
});

test("Ask that cannot answer still leads to the team", async ({ page }) => {
  const { ana } = await openOffice(page, board([]), [{ id: "ana" }]);
  const field = ana!.getByRole("textbox", {
    name: "What do you want to know?",
  });
  for (const [code, message, says] of [
    [
      "rate_limited",
      "You asked 30 questions.",
      "You asked 30 questions. Your team",
    ],
    ["cancelled", "Closed.", "You closed the answer."],
  ] as const) {
    await page.evaluate((ask) => void (window.office.says = { ask }), {
      code,
      message,
    });
    await field.fill("Why?");
    await field.press("Enter");
    await expect(said(ana!, says)).toBeVisible();
  }
  // No in Office's form: the question is still there to ask.
  await page.evaluate(
    () =>
      void (window.office.says = {
        "cards.create": { code: "cancelled", message: "No." },
      }),
  );
  await button(ana!, "Ask the team").click();
  await expect(field).toHaveValue("Why?");
  await expect(button(ana!, "Ask the team")).toBeVisible();

  await field.fill("a".repeat(301));
  await expect(
    ana!.getByRole("alert").filter({ hasText: "301" }),
  ).toBeVisible();
  const before = (await calls(page, "ask")).length;
  await field.press("Enter");
  expect(await calls(page, "ask")).toHaveLength(before);
});

test("who may only read sees the questions, and nothing that would refuse", async ({
  page,
}) => {
  const q = question("Who signs the lease?", "ben");
  const { ana } = await openOffice(page, board([q], { canChange: false }), [
    { id: "ana", path: `waiting/${q.id}` },
  ]);
  await expect(ana!.getByText("not answer it")).toBeVisible();
  for (const name of [
    "Save as a page",
    "A page answers it already",
    "Mark as answered, without a page",
  ])
    await expect(button(ana!, name)).toHaveCount(0);
  await ana!
    .getByRole("textbox", { name: "What do you want to know?" })
    .fill("Who?");
  await button(ana!, "Ask").click();
  await expect(said(ana!, "You may read this board")).toBeVisible();
  await expect(button(ana!, "Ask the team")).toHaveCount(0);
  await tab(ana!, "Yours").click();
  await expect(
    ana!.getByText("Questions of the team will show here"),
  ).toBeVisible();
});

test("a list shows 50 rows, then 50 more, the last answer first", async ({
  page,
}) => {
  const many = Array.from({ length: 5_000 }, (_, i) =>
    question(
      `Question ${i}`,
      "ben",
      i % 2 ? done(new Date(Date.UTC(2027, 0, 1, 0, i)).toISOString()) : {},
    ),
  );
  const { ana } = await openOffice(page, board(many, { truncated: true }), [
    { id: "ana", path: "answered" },
  ]);
  const rows = list(ana!, "Answered").getByRole("option");
  await expect(rows).toHaveCount(50);
  await expect(rows.first()).toContainText("Question 4999");
  await expect(ana!.getByText("more than 5,000 cards")).toBeVisible();
  await button(ana!, "Show more").click();
  await expect(rows).toHaveCount(100);
});

test("the keyboard alone goes to a question, and Back leads out", async ({
  page,
}) => {
  const [a, b] = [question("First", "ben"), question("Second", "ben")];
  const { ana } = await openOffice(page, board([a, b]), [{ id: "ana" }]);
  await tab(ana!, "Waiting").focus();
  await page.keyboard.press("Enter");
  await list(ana!, "Waiting").getByRole("option").first().focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(ana!.getByRole("heading", { name: "Second" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.office.paths.ana))
    .toBe(`waiting/${b.id}`);
  await page.evaluate(() => window.office.goTo("ana", "waiting"));
  await expect(ana!.getByText("Select a question to read")).toBeVisible();
});

for (const width of [1280, 390])
  test(`/question opens ready to write, ${width}`, async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const q = question("Who signs the lease?", "ben");
    const { ana } = await openOffice(page, board([q]), [
      { id: "ana", path: "ask" },
    ]);
    const box = ana!.getByRole("textbox", {
      name: "What do you want to know?",
    });
    // Safari gives a page no cursor before the person's first key or click in it.
    if (browserName !== "webkit") await expect(box).toBeFocused();
    await expect(box).toHaveValue("");
    await list(ana!, "Waiting").getByRole("option").click();
    await expect(answerBox(ana!)).toBeVisible();
    await page.evaluate(() => window.office.goTo("ana", "ask"));
    await expect(box).toBeFocused();
    await page.keyboard.type("Who has the key?");
    await expect(box).toHaveValue("Who has the key?");
  });

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("a question fills the screen, with Back to the list", async ({
    page,
  }) => {
    const q = question("Who signs the lease?", "ben");
    const { ana } = await openOffice(page, board([q]), [{ id: "ana" }]);
    const row = list(ana!, "Waiting").getByRole("option");
    await row.tap();
    await expect(answerBox(ana!)).toBeVisible();
    await expect(button(ana!, "Ask")).toBeHidden();
    for (const b of await ana!.getByRole("button").all())
      if (await b.isVisible())
        expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    await button(ana!, "Back").tap();
    await expect(row).toBeVisible();
    await expect(button(ana!, "Ask")).toBeVisible();
  });
});

for (const [width, dark] of [
  [1280, false],
  [1280, true],
  [390, false],
  [390, true],
] as const)
  test(`has no fault for a screen reader, ${width} ${dark ? "dark" : "light"}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 844 });
    const q = question("Combien de temps remboursons-nous un client ?", "ben", {
      ownerId: "ben",
      ownerName: "Ben Okafor",
    });
    const answered = question("Where is the VPN guide?", "ana", {
      ...done(),
      fields: { ctoup_answers_page: PAGE_ID },
    });
    const { ana: f } = await openOffice(
      page,
      board([q, answered]),
      [{ id: "ana", locale: dark ? "fr-FR" : "en-GB" }],
      { dark },
    );
    const looks = async (name: string) => {
      const found = await new AxeBuilder({ page: page as never }).analyze();
      expect(
        found.violations.filter((v) =>
          v.nodes.some((n) => n.target.length > 2),
        ),
      ).toEqual([]);
      expect(
        await f!.locator("html").evaluate((e) => e.scrollWidth - e.clientWidth),
      ).toBe(0);
      await page.screenshot({ path: info.outputPath(`${name}.png`) });
    };
    await expect(f!.getByRole("option")).toHaveCount(1);
    await f!.getByRole("textbox").first().fill("Pourquoi ?");
    await f!.getByRole("textbox").first().press("Enter");
    await expect(
      f!.getByRole("button", {
        name: dark ? "Demander à l'équipe" : "Ask the team",
      }),
    ).toBeVisible();
    await looks("list");
    await f!.getByRole("option").click();
    await f!
      .getByRole("button", {
        name: dark ? "Une page y répond" : "A page answers",
      })
      .click();
    await looks("question");
    await page.evaluate(
      (path) => window.office.goTo("ana", path),
      `answered/${answered.id}`,
    );
    await expect(
      f!.getByText(dark ? "La réponse est une page" : "The answer is a page"),
    ).toBeVisible();
    await looks("answered");
  });
