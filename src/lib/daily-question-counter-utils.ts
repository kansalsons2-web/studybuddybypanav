import type { DailyQuestionCount } from "./daily-question-counter-types";

export function recentQuestionDates(endDate: string, days: number) {
  if (!Number.isInteger(days) || days < 1) return [];

  const end = new Date(`${endDate}T00:00:00.000Z`);
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - (days - index - 1));
    return date.toISOString().slice(0, 10);
  });
}

export function sumQuestionCounts(counts: DailyQuestionCount[], dates: string[]) {
  const byDate = new Map(counts.map((entry) => [entry.question_date, entry.questions_done]));
  return dates.reduce((total, date) => total + (byDate.get(date) ?? 0), 0);
}