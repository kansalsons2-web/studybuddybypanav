export type DailyQuestionCount = {
  id: string;
  question_date: string;
  questions_done: number;
  updated_at: string;
};

export type DailyQuestionCountInput = {
  question_date: string;
  questions_done: number;
};