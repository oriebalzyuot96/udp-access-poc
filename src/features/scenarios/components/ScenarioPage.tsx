import { AidKind } from '../../layout/enums/aid-kind.enum';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { useHttp } from '../../../core/http/providers/HttpProvider';
import { HttpError } from '../../../core/http/services/http-error';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import {
  IconName,
  UiButton,
  UiButtonVariant,
  UiEmptyState,
  UiInlineAlert,
  UiLoader,
  UiLoaderMode,
  UiSection,
  UiSegmented,
  useToast,
} from '../../../shared/ui';
import { Page, PageSplit } from '../../layout/components/Page';
import { useScenarios } from '../hooks/use-scenarios.hook';
import { useStepPlayer } from '../hooks/use-step-player.hook';
import type { CallResult } from '../interfaces/call-result.interface';
import '../styles/scenarios.scss';
import { ScenarioStage } from './ScenarioStage';
import { ScenarioTimeline } from './ScenarioTimeline';

/** Plays one flow step by step. Steps with a call really call the simulated services, through the interceptors. */
export function ScenarioPage() {
  const { id } = useParams();
  const { t, local } = useI18n();
  const { notify } = useToast();
  const { client } = useHttp();
  const { scenarios, actorName, loading } = useScenarios();
  const scenario = scenarios.find((s) => s.id === id);
  const [variantId, setVariantId] = useState('');
  const variant = scenario?.variants.find((v) => v.id === variantId) ?? scenario?.variants[0];
  const steps = variant?.steps ?? [];
  const player = useStepPlayer(steps.length, `${id}:${variant?.id}`);
  const step = steps[player.index];
  const [calls, setCalls] = useState<Record<string, CallResult | null>>({});
  const callKey = `${variant?.id}:${player.index}`;
  const toasted = useRef('');

  // Make the step's call once, when the player first reaches it.
  useEffect(() => {
    const call = step?.call;
    if (!call || callKey in calls) return;
    setCalls((all) => ({ ...all, [callKey]: null }));
    client
      .request({ method: call.method, url: call.path, body: call.body, meta: { anonymous: call.anonymous } })
      .then((r) => ({ status: r.status, code: null, body: r.body }))
      .catch((e: unknown) => {
        const error = HttpError.from(e);
        return { status: error.status, code: error.code, body: error.response?.body ?? null };
      })
      .then((result) => setCalls((all) => ({ ...all, [callKey]: result })));
  }, [step, callKey, calls, client]);

  // Say the outcome once per variant, when its last step is reached.
  useEffect(() => {
    const key = `${id}:${variant?.id}`;
    if (!variant || !player.done || steps.length < 2 || toasted.current === key) return;
    toasted.current = key;
    notify(local(variant.outcome.text), variant.outcome.tone);
  }, [player.done, variant, steps.length, id, notify, local]);

  if (loading) return <UiLoader mode={UiLoaderMode.Inline} label={t('loader.page')} />;
  if (!scenario || !variant || !step) {
    return (
      <Page title={t('common.notFound')}>
        <UiEmptyState icon={IconName.Play} text={t('common.notFound.text')} action={<UiButton to={RoutePath.Scenarios}>{t('scenarios.back')}</UiButton>} />
      </Page>
    );
  }

  const restartOutcome = () => {
    toasted.current = '';
    player.reset();
  };

  return (
    <Page
      aid={AidKind.Reviewer}
      title={local(scenario.title)}
      lead={local(scenario.summary)}
      source={scenario.srs}
      actions={<UiButton variant={UiButtonVariant.Ghost} icon={IconName.ArrowStart} to={RoutePath.Scenarios}>{t('scenarios.back')}</UiButton>}
    >
      {scenario.variants.length > 1 && (
        <div className="scenario-variants">
          <span className="ui-field__label" aria-hidden="true">{t('scenarios.variant')}</span>
          <UiSegmented
            label={t('scenarios.variant')}
            value={variant.id}
            onChange={(v) => {
              toasted.current = '';
              setVariantId(v);
            }}
            options={scenario.variants.map((v) => ({ value: v.id, label: local(v.label) }))}
          />
        </div>
      )}

      <PageSplit mainFirstOnPhone>
        <UiSection title={t('scenarios.steps')} icon={IconName.List} card>
          <ScenarioTimeline steps={steps} current={player.index} actorName={actorName} onSelect={player.goTo} />
        </UiSection>

        <div className="u-stack">
          <UiSection title={t('scenarios.now')} icon={IconName.Play} card>
            <ScenarioStage step={step} index={player.index} total={steps.length} actorName={actorName} call={step.call ? calls[callKey] : undefined} />
            <div className="scenario-controls" role="group" aria-label={t('scenarios.controls')}>
              <UiButton variant={UiButtonVariant.Secondary} icon={IconName.ArrowStart} onClick={player.back} disabled={player.index === 0}>
                {t('scenarios.back1')}
              </UiButton>
              {player.playing ? (
                <UiButton icon={IconName.Pause} onClick={player.pause}>{t('scenarios.pause')}</UiButton>
              ) : (
                <UiButton icon={IconName.Play} onClick={player.play}>{player.done ? t('scenarios.replay') : t('scenarios.play')}</UiButton>
              )}
              <UiButton variant={UiButtonVariant.Secondary} iconEnd={IconName.ArrowEnd} onClick={player.next} disabled={player.done}>
                {t('scenarios.next')}
              </UiButton>
              <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Rotate} onClick={restartOutcome}>{t('scenarios.reset')}</UiButton>
            </div>
          </UiSection>

          {player.done && (
            <UiSection title={t('scenarios.outcome')} icon={IconName.Flag} live>
              <UiInlineAlert tone={variant.outcome.tone}>{local(variant.outcome.text)}</UiInlineAlert>
            </UiSection>
          )}
        </div>
      </PageSplit>
    </Page>
  );
}
