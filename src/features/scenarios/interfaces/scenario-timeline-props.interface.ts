import type { ScenarioStep } from './scenario-step.interface';

export interface ScenarioTimelineProps {
  steps: ScenarioStep[];
  current: number;
  actorName: (id: string) => string;
  onSelect: (index: number) => void;
}
