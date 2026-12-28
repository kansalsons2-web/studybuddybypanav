import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { getDailyQuestionCounts, saveDailyQuestionCount } from "./daily-question-counter.functions";
import type { DailyQuestionCount, DailyQuestionCountInput } from "./daily-question-counter-types";
import { recentQuestionDates } from "./daily-question-counter-utils";
import { today } from "./jee-utils";

export function dailyQuestionCountsQueryOptions() {
  const currentDate = today();
  const fromDate = recentQuestionDates(currentDate, 14)[0] ?? currentDate;

  return queryOptions({
    queryKey: ["daily-question-counts", fromDate],
    queryFn: () => getDailyQuestionCounts({ data: { from_date: fromDate } }),
  });
}

export function useDailyQuestionCounter() {
  const { data } = useSuspenseQuery(dailyQuestionCountsQueryOptions());
  const queryClient = useQueryClient();
  const saveFn = useServerFn(saveDailyQuestionCount);
  const saveMutation = useMutation({
    mutationFn: (input: DailyQuestionCountInput) => saveFn({ data: input }),
  });

  return {
    counts: data as DailyQuestionCount[],
    isSaving: saveMutation.isPending,
    saveDailyQuestionCount: async (input: DailyQuestionCountInput) => {
      await saveMutation.mutateAsync(input);
      await queryClient.invalidateQueries({ queryKey: ["daily-question-counts"] });
    },
  };
}