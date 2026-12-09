import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { IconName, UiBadge, UiTable, UiButton, UiButtonVariant, UiSection, UiTone, useToast, UiHelp } from '../../../shared/ui';
import { CustomerStanding } from '../enums/customer-standing.enum';
import { PortalAction } from '../enums/portal-action.enum';
import { PortalPrompt } from '../enums/portal-prompt.enum';
import type { PortalServicesProps } from '../interfaces/portal-services-props.interface';
import type { ServiceRow } from '../interfaces/service-row.interface';
import { PortalPromptDialog } from './PortalPromptDialog';

/** What each standing gets for each sample action: null means the action goes ahead. */
const PROMPT: Record<CustomerStanding, Record<PortalAction, PortalPrompt | null>> = {
  [CustomerStanding.Verified]: { [PortalAction.Submit]: null, [PortalAction.ActForEstablishment]: null },
  [CustomerStanding.Basic]: { [PortalAction.Submit]: PortalPrompt.Upgrade, [PortalAction.ActForEstablishment]: PortalPrompt.Upgrade },
  [CustomerStanding.Local]: { [PortalAction.Submit]: PortalPrompt.NotThisApp, [PortalAction.ActForEstablishment]: PortalPrompt.Link },
  [CustomerStanding.LocalLinked]: { [PortalAction.Submit]: PortalPrompt.UseUaePass, [PortalAction.ActForEstablishment]: PortalPrompt.UseUaePass },
};

/** Where a sample comes from: what the documents say and what is only a POC example. In the help drawer, closed by default. */
function SourceNote({ title, text, refs }: { title: string; text: string; refs: string[] }) {
  const { t } = useI18n();
  // The references show as tags in the drawer, so they are taken out of the sentence (mixed directions wrap badly).
  return (
    <UiHelp title={t('portal.sample.why')} subtitle={title} refs={refs}>
      <p>{text.replace(/s*([A-Z][^)]*)/g, '')}</p>
    </UiHelp>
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

  const rows: ServiceRow[] = [
    {
      id: 'permit', title: t('portal.sample.permit'), why: t('portal.sample.permitWhy'), text: t('portal.sample.permitText'),
      refs: ['FR-CU-05', 'BR-06', 'FR-CU-06', 'AC-09', 'FR-LOC-06', 'AC-21', 'AC-10', 'Q-05'],
      action: <UiButton icon={IconName.Send} onClick={() => run(PortalAction.Submit)}>{t('portal.sample.submit')}</UiButton>,
    },
    {
      id: 'establishment', title: t('portal.sample.establishment'), why: t('portal.sample.establishmentWhy'),
      text: status.standing === CustomerStanding.Verified ? t('portal.sample.establishmentCount', { count: String(establishments) }) : t('portal.sample.establishmentText'),
      refs: ['FR-EST-01', 'FR-EST-02', 'FR-EST-03', 'BR-06', 'FR-LOC-06', 'AC-10', 'AC-11'],
      action: <UiButton variant={UiButtonVariant.Secondary} icon={IconName.Building} onClick={() => run(PortalAction.ActForEstablishment)}>{t('portal.sample.actFor')}</UiButton>,
    },
  ];

  return (
    <UiSection title={t('portal.sample.title')} icon={IconName.Send} lead={t('portal.sample.lead')}>
      {/* One table, like the tables of the SRS wireframes (B-05): service, what it needs, what it does, the action. */}
      <UiTable<ServiceRow>
        caption={t('portal.sample.title')}
        rows={rows}
        rowKey={(r) => r.id}
        columns={[
          { id: 'service', header: t('portal.col.service'), rowHeader: true, primary: true, cell: (r) => (
            <span className="portal-services__name">{r.title}<SourceNote title={r.title} text={r.why} refs={r.refs} /></span>
          ), sortValue: (r) => r.title },
          { id: 'needs', header: t('portal.col.needs'), cell: () => <UiBadge tone={UiTone.Info}>{t('portal.sample.needs')}</UiBadge>, unsortable: true },
          { id: 'text', header: t('portal.col.what'), cell: (r) => r.text, unsortable: true },
          { id: 'action', header: t('portal.col.action'), cell: (r) => r.action, unsortable: true },
        ]}
      />
      <PortalPromptDialog prompt={prompt} app={status.app} onClose={() => setPrompt(null)} />
    </UiSection>
  );
}
