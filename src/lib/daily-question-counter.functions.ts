import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const getDailyQuestionCounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ from_date: dateSchema }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("daily_question_counts")
      .select("id, question_date, questions_done, updated_at")
      .gte("question_date", data.from_date)
      .order("question_date", { ascending: true });

    if (error) throw new Error("Unable to load daily question counts.");
    return rows ?? [];
  });

export const saveDailyQuestionCount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        question_date: dateSchema,
        questions_done: z.number().int().min(0),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("daily_question_counts").upsert(
      {
        user_id: context.userId,
        question_date: data.question_date,
        questions_done: data.questions_done,
      },
      { onConflict: "user_id,question_date" },
    );

    if (error) throw new Error("Unable to save the daily question count.");
    return { ok: true };
  });