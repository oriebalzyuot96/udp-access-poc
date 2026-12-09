import type { BusinessTask } from '../../../core/data/interfaces/business-task.interface';

/** The screens a task opens, as its BFF registered them (tasks.json "screens"); empty when not given. */
export function taskScreens(task: BusinessTask): string[] {
  const screens = (task as BusinessTask & { screens?: unknown }).screens;
  return Array.isArray(screens) ? screens.filter((s): s is string => typeof s === 'string') : [];
}
