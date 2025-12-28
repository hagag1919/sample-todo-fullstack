export const summarizeTasks = (tasks = []) => {
  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === 'pending').length;
  const inProgress = tasks.filter((task) => task.status === 'in_progress').length;
  const done = tasks.filter((task) => task.status === 'done').length;

  return {
    total,
    pending,
    inProgress,
    done
  };
};
