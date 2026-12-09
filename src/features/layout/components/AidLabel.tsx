import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { IconName, UiIcon, UiIconSize } from '../../../shared/ui';
import { AidKind } from '../enums/aid-kind.enum';
import '../styles/aid-label.scss';

const TEXT: Record<AidKind, TranslationKey> = {
  [AidKind.Simulation]: 'aid.simulation',
  [AidKind.Reviewer]: 'aid.reviewer',
  [AidKind.Sample]: 'aid.sample',
  [AidKind.TestOnly]: 'aid.testOnly',
  [AidKind.Proposal]: 'aid.proposal',
  [AidKind.Demo]: 'aid.demo',
  [AidKind.Enhancement]: 'aid.enhancement',
};

/** A clear label on anything that is a simulation or a reviewer aid, not a screen of the system (out-extra "keep-aid"). */
export function AidLabel({ kind, text }: { kind: AidKind; /** Overrides the kind’s default words. */ text?: string }) {
  const { t } = useI18n();
  return (
    <span className="aid-label" role="note">
      <UiIcon name={IconName.Flask} size={UiIconSize.Sm} />
      <span>{text ?? t(TEXT[kind])}</span>
    </span>
  );
}
