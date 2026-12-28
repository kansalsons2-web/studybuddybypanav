import { expect, test } from "bun:test";
import { recentQuestionDates, sumQuestionCounts } from "../src/lib/daily-question-counter-utils.ts";

test("recent question dates stay ordered across a month boundary", () => {
  expect(recentQuestionDates("2026-03-02", 3)).toEqual([
    "2026-02-28",
    "2026-03-01",
    "2026-03-02",
  ]);
});

test("question totals include saved days and treat missing days as zero", () => {
  const counts = [
    { question_date: "2026-03-01", questions_done: 12 },
    { question_date: "2026-03-03", questions_done: 8 },
  ];

  expect(sumQuestionCounts(counts, ["2026-03-01", "2026-03-02", "2026-03-03"])).toBe(20);
});