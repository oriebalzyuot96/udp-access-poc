import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiButton, UiButtonVariant, UiCard, UiCardElement, UiSection, UiTag, UiTone, useToast } from '../../../shared/ui';
import { CustomerStanding } from '../enums/customer-standing.enum';
import { PortalAction } from '../enums/portal-action.enum';
import { PortalPrompt } from '../enums/portal-prompt.enum';
import type { PortalServicesProps } from '../interfaces/portal-services-props.interface';
import { PortalPromptDialog } from './PortalPromptDialog';

/** What each standing gets for each sample action: null means the action goes ahead. */
const PROMPT: Record<CustomerStanding, Record<PortalAction, PortalPrompt | null>> = {
  [CustomerStanding.Verified]: { [PortalAction.Submit]: null, [PortalAction.ActForEstablishment]: null },
  [CustomerStanding.Basic]: { [PortalAction.Submit]: PortalPrompt.Upgrade, [PortalAction.ActForEstablishment]: PortalPrompt.Upgrade },
  [CustomerStanding.Local]: { [PortalAction.Submit]: PortalPrompt.NotThisApp, [PortalAction.ActForEstablishment]: PortalPrompt.Link },
  [CustomerStanding.LocalLinked]: { [PortalAction.Submit]: PortalPrompt.UseUaePass, [PortalAction.ActForEstablishment]: PortalPrompt.UseUaePass },
};

/** Where a sample comes from: what the documents say and what is only a POC example. */
function SourceNote({ text, refs }: { text: string; refs: string[] }) {
  const { t } = useI18n();
  return (
    <details className="portal-services__why">
      <summary>{t('portal.sample.why')}</summary>
      {/* The references show as tags below, so they are taken out of the sentence (mixed directions wrap badly). */}
      <p>{text.replace(/\s*\([A-Z][^)]*\)/g, '')}</p>
      <p className="portal-services__refs">{refs.map((r) => <UiTag key={r}>{r}</UiTag>)}</p>
    </details>
  );
}

/**
 * Two sample services so the prompts can be seen: submitting an application and acting for an
 * establishment. A verified customer goes ahead; the others are told, in plain words, what would allow it.
 */
export function PortalServices({ status, establishments }: PortalServicesProps) {
  const { t } = useI18n();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState<PortalPrompt | null>(null);

  const run = (action: PortalAction): void => {
    const blocked = PROMPT[status.standing][action];
    if (blocked) return setPrompt(blocked);
    if (action === PortalAction.Submit) return notify(t('portal.sample.submitted'), UiTone.Success);
    navigate(RoutePath.ChooseEstablishment);
  };

  return (
    <UiSection title={t('portal.sample.title')} icon={IconName.Send} lead={t('portal.sample.lead')}>
      <ul className="portal-services">
        <UiCard as={UiCardElement.Li}>
          <div className="portal-services__head">
            <h3 className="portal-services__title">{t('portal.sample.permit')}</h3>
            <UiTag>{t('portal.sample.needs')}</UiTag>
          </div>
          <p className="portal-services__text">{t('portal.sample.permitText')}</p>
          <SourceNote text={t('portal.sample.permitWhy')} refs={['FR-CU-05', 'BR-08', 'FR-CU-06', 'AC-09', 'FR-LOC-06', 'AC-21', 'AC-10', 'Q-05']} />
          <div className="portal-services__actions">
            <UiButton icon={IconName.Send} onClick={() => run(PortalAction.Submit)}>{t('portal.sample.submit')}</UiButton>
          </div>
        </UiCard>
        <UiCard as={UiCardElement.Li}>
          <div className="portal-services__head">
            <h3 className="portal-services__title">{t('portal.sample.establishment')}</h3>
            <UiTag>{t('portal.sample.needs')}</UiTag>
          </div>
          <p className="portal-services__text">
            {status.standing === CustomerStanding.Verified ? t('portal.sample.establishmentCount', { count: String(establishments) }) : t('portal.sample.establishmentText')}
          </p>
          <SourceNote text={t('portal.sample.establishmentWhy')} refs={['FR-EST-01', 'FR-EST-02', 'FR-EST-03', 'BR-08', 'FR-LOC-06', 'AC-10', 'AC-11']} />
          <div className="portal-services__actions">
            <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Building} onClick={() => run(PortalAction.ActForEstablishment)}>{t('portal.sample.actFor')}</UiButton>
          </div>
        </UiCard>
      </ul>
      <PortalPromptDialog prompt={prompt} app={status.app} onClose={() => setPrompt(null)} />
    </UiSection>
  );
}
