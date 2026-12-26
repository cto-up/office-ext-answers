import { expect, it } from "vitest";
import { markdownOf } from "../page/src/markdown";

it.each([
  ["<p>One</p><p>Two<br>three</p>", "One\n\nTwo  \nthree"],
  [
    "<p>It is <strong>14 days </strong>or <em>more</em></p>",
    "It is **14 days** or *more*",
  ],
  [
    "<ul><li>One</li><li>Two<ul><li>In</li></ul></li></ul>",
    "- One\n- Two\n  - In",
  ],
  ["<p>Do:</p><ol><li>Ask</li><li>Pay</li></ol>", "Do:\n\n1. Ask\n2. Pay"],
  [
    '<p><a href="https://acme.example/a (b)">Terms</a></p>',
    "[Terms](https://acme.example/a%20%28b%29)",
  ],
  // What they typed stays what they typed.
  [
    "<p>2 * 3 * 4 and [x] and &lt;b&gt;</p>",
    "2 \\* 3 \\* 4 and \\[x\\] and \\<b>",
  ],
  [
    "<p># 4 is late</p><p>- 5 degrees</p><p>1. May</p>",
    "\\# 4 is late\n\n\\- 5 degrees\n\n1\\. May",
  ],
  ["<p>see order_id and _this_</p>", "see order_id and \\_this\\_"],
  ["<p> </p><p></p>", ""],
])("%s", (html, markdown) => {
  expect(markdownOf(html)).toBe(markdown);
});
