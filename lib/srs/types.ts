export interface ItemState {
  code: string;
  algo: 'leitner';
  box: number; // 1..intervals.length
  dueAt: Date;
  lastReviewAt: Date | null;
  reps: number;
  lapses: number;
}
