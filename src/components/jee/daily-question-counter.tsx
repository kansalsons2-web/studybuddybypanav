import { useState, type FormEvent } from "react";
import { Hash, TrendingUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { today } from "@/lib/jee-utils";
import { useDailyQuestionCounter } from "@/lib/daily-question-counter-hooks";
import { recentQuestionDates, sumQuestionCounts } from "@/lib/daily-question-counter-utils";

export function DailyQuestionCounter() {
  const { counts, isSaving, saveDailyQuestionCount } = useDailyQuestionCounter();
  const currentDate = today();
  const currentCount = counts.find((entry) => entry.question_date === currentDate)?.questions_done ?? 0;
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? String(currentCount);
  const enteredCount = Number(value);
  const validCount = value.trim() !== "" && Number.isSafeInteger(enteredCount) && enteredCount >= 0;

  const dates = recentQuestionDates(currentDate, 7);
  const days = dates.map((date) => ({
    date,
    count: counts.find((entry) => entry.question_date === date)?.questions_done ?? 0,
  }));
  const weeklyTotal = sumQuestionCounts(counts, dates);
  const maxDailyCount = Math.max(1, ...days.map((day) => day.count));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validCount) {
      toast.error("Enter a whole number of questions, starting at zero.");
      return;
    }

    try {
      await saveDailyQuestionCount({ question_date: currentDate, questions_done: enteredCount });
      setDraft(null);
      toast.success("Today's question total was saved.");
    } catch {
      toast.error("Couldn't save today's question total. Please try again.");
    }
  }

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-2">
      <section className="mission-gradient relative overflow-hidden rounded-2xl border border-primary/20 p-5">
        <div className="gold-glow pointer-events-none absolute -right-16 -top-20 size-48 rounded-full opacity-20 blur-3xl" />
        <div className="relative">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                <Hash className="size-4" /> Daily practice
              </div>
              <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
                Question counter
              </h2>
            </div>
            <div className="text-right">
              <div className="font-display text-3xl font-bold tabular-nums text-foreground">
                {currentCount.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">solved today</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <label htmlFor="daily-question-total" className="text-xs font-medium text-muted-foreground">
              Update today’s total
            </label>
            <div className="flex flex-wrap gap-2 sm:flex-nowrap">
              <input
                id="daily-question-total"
                aria-label="Questions completed today"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={value}
                onChange={(event) => setDraft(event.target.value)}
                className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-input px-3 text-sm text-foreground outline-none focus:border-primary"
              />
              <Button type="submit" disabled={!validCount || isSaving || enteredCount === currentCount}>
                {isSaving ? "Saving…" : "Save total"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Your total is kept by date and updates your recent history.</p>
          </form>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card/40 p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              <TrendingUp className="size-4" /> Recent progress
            </div>
            <h2 className="mt-1 font-display text-lg font-semibold text-foreground">Last 7 days</h2>
          </div>
          <div className="text-right">
            <div className="font-display text-xl font-bold tabular-nums text-accent">
              {weeklyTotal.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">questions</div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2" aria-label="Questions solved each of the last seven days">
          {days.map((day) => {
            const height = Math.max(4, Math.round((day.count / maxDailyCount) * 100));
            const label = new Date(`${day.date}T00:00:00`).toLocaleDateString("en-US", {
              weekday: "short",
            });
            return (
              <div key={day.date} className="flex min-w-0 flex-col items-center gap-1.5">
                <span className="text-[10px] font-medium tabular-nums text-muted-foreground">
                  {day.count > 0 ? day.count.toLocaleString() : "—"}
                </span>
                <div className="flex h-16 w-full items-end justify-center rounded-md bg-secondary/60 p-1">
                  <div
                    className={`w-full rounded-sm ${day.date === currentDate ? "bg-primary" : "bg-accent/70"}`}
                    style={{ height: `${height}%` }}
                    title={`${day.date}: ${day.count} questions`}
                  />
                </div>
                <span className={`text-[10px] ${day.date === currentDate ? "font-semibold text-primary" : "text-muted-foreground"}`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}