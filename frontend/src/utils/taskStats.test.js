import { describe, expect, it } from 'vitest';
import { summarizeTasks } from './taskStats';

const tasks = [
  { id: 1, status: 'pending' },
  { id: 2, status: 'in_progress' },
  { id: 3, status: 'done' },
  { id: 4, status: 'done' }
];

describe('summarizeTasks', () => {
  it('counts tasks by status', () => {
    const summary = summarizeTasks(tasks);
    expect(summary).toEqual({
      total: 4,
      pending: 1,
      inProgress: 1,
      done: 2
    });
  });

  it('handles empty arrays', () => {
    expect(summarizeTasks([])).toEqual({
      total: 0,
      pending: 0,
      inProgress: 0,
      done: 0
    });
  });
});
