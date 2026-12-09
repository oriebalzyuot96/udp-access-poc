import { useCallback, useMemo } from 'react';
import { useApiQuery } from '../../../core/http/hooks/use-api-query.hook';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { Actor } from '../interfaces/actor.interface';
import type { Scenario } from '../interfaces/scenario.interface';
import type { ScenarioLibrary } from '../interfaces/scenario-library.interface';

/** Loads the flows and the actors through the HTTP client, as a real page would load them from a service. */
export function useScenarios(): ScenarioLibrary {
  const { local } = useI18n();
  const scenarios = useApiQuery<Scenario[]>('/api/scenarios');
  const actors = useApiQuery<Actor[]>('/api/actors');
  const byId = useMemo(() => new Map((actors.data ?? []).map((a) => [a.id, a])), [actors.data]);
  const actorName = useCallback(
    (id: string) => {
      const actor = byId.get(id);
      return actor ? local(actor.name) : id;
    },
    [byId, local],
  );
  const reloadScenarios = scenarios.reload;
  const reloadActors = actors.reload;

  return {
    scenarios: scenarios.data ?? [],
    actors: actors.data ?? [],
    actorName,
    loading: scenarios.loading || actors.loading,
    error: scenarios.error ?? actors.error,
    reload: useCallback(() => {
      reloadScenarios();
      reloadActors();
    }, [reloadScenarios, reloadActors]),
  };
}
