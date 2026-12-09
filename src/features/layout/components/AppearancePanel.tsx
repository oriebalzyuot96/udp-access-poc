import { AidLabel } from './AidLabel';
import { AidKind } from '../enums/aid-kind.enum';
import { useState } from 'react';
import { ResolvedTheme } from '../../../core/appearance/enums/resolved-theme.enum';
import { Toggle } from '../../../core/appearance/enums/toggle.enum';
import { useAppearance } from '../../../core/appearance/providers/AppearanceProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { IconName, UiButton, UiButtonVariant, UiChoiceCards, UiDialog, UiDialogPlacement, UiIconButton, UiSegmented, UiTabs, UiToggle } from '../../../shared/ui';
import {
  APPEARANCE_TABS,
  CONTRAST_CHOICES,
  CURSOR_CHOICES,
  DARK_SURFACE_CHOICES,
  MOTION_CHOICES,
  READING_SWITCHES,
  SPACING_CHOICES,
  TEXT_SIZE_LABEL,
  THEME_CHOICES,
} from '../constants/appearance-panel.constants';
import { AppearanceTab } from '../enums/appearance-tab.enum';
import { ChoiceArtKind } from '../enums/choice-art-kind.enum';
import type { AppearanceChoice } from '../interfaces/appearance-choice.interface';
import type { AppearancePanelProps } from '../interfaces/appearance-panel-props.interface';
import '../styles/appearance-panel.scss';
import { AppearanceGroup } from './AppearanceGroup';
import { AppearancePreview } from './AppearancePreview';
import { ChoiceArt } from './ChoiceArt';

/** Accessibility and display, in three tabs as in Digital.Contracts.UI. Every change is animated by the provider. */
export function AppearancePanel({ open, onClose }: AppearancePanelProps) {
  const { t } = useI18n();
  const a = useAppearance();
  const d = a.display;
  const [tab, setTab] = useState(AppearanceTab.Display);

  const options = <T extends string>(choices: AppearanceChoice<T>[]) => choices.map((c) => ({ value: c.value, label: t(c.label) }));
  const cards = <T extends string>(choices: AppearanceChoice<T>[], kind: ChoiceArtKind) =>
    choices.map((c) => ({ value: c.value, label: t(c.label), hint: c.hint && t(c.hint), art: <ChoiceArt kind={kind} value={c.value} /> }));

  return (
    <UiDialog
      open={open}
      onClose={onClose}
      placement={UiDialogPlacement.End}
      title={t('a11y.title')}
      subtitle={t('a11y.subtitle')}
      footer={
        <>
          <UiButton variant={UiButtonVariant.Ghost} icon={IconName.Rotate} disabled={!a.displayChanged} onClick={a.resetDisplay}>{t('a11y.reset')}</UiButton>
          <UiButton onClick={onClose}>{t('a11y.done')}</UiButton>
        </>
      }
    >
      <div className="a11y-panel">
        <AidLabel kind={AidKind.Enhancement} />
        <AppearancePreview />

        <UiTabs label={t('a11y.title')} value={tab} onChange={setTab} tabs={APPEARANCE_TABS.map((x) => ({ value: x.value, label: t(x.label), icon: x.icon }))}>
          {tab === AppearanceTab.Display && (
            <>
              <AppearanceGroup title={t('a11y.theme')}>
                <UiChoiceCards label={t('a11y.theme')} columns={4} value={a.theme} onChange={a.setTheme} options={cards(THEME_CHOICES, ChoiceArtKind.Theme)} />
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.darkSurface')} hint={t('a11y.darkSurface.hint')}>
                <UiChoiceCards
                  label={t('a11y.darkSurface')}
                  value={a.resolvedTheme === ResolvedTheme.Dark ? d.darkSurface : null}
                  onChange={a.chooseDarkSurface}
                  options={cards(DARK_SURFACE_CHOICES, ChoiceArtKind.DarkSurface)}
                />
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.contrast')}>
                <UiChoiceCards label={t('a11y.contrast')} columns={2} value={d.contrast} onChange={(v) => a.setDisplay('contrast', v)} options={cards(CONTRAST_CHOICES, ChoiceArtKind.Contrast)} />
              </AppearanceGroup>
            </>
          )}

          {tab === AppearanceTab.Reading && (
            <>
              <AppearanceGroup title={t('a11y.textSize')}>
                <div className="a11y-stepper">
                  <UiIconButton icon={IconName.Minus} label={t('a11y.textSmaller')} disabled={!a.canStepText(-1)} onClick={() => a.stepText(-1)} />
                  <output className="a11y-stepper__value" aria-live="polite">{TEXT_SIZE_LABEL[d.textSize]}</output>
                  <UiIconButton icon={IconName.Plus} label={t('a11y.textLarger')} disabled={!a.canStepText(1)} onClick={() => a.stepText(1)} />
                </div>
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.spacing')}>
                <UiSegmented label={t('a11y.spacing')} value={d.spacing} onChange={(v) => a.setDisplay('spacing', v)} options={options(SPACING_CHOICES)} />
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.cursor')}>
                <UiSegmented label={t('a11y.cursor')} value={d.cursor} onChange={(v) => a.setDisplay('cursor', v)} options={options(CURSOR_CHOICES)} />
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.fonts')}>
                <div className="a11y-switches">
                  {READING_SWITCHES.map((s) => (
                    <UiToggle key={s.key} label={t(s.label)} hint={t(s.hint)} checked={d[s.key] === Toggle.On} onChange={(on) => a.setDisplay(s.key, on ? Toggle.On : Toggle.Off)} />
                  ))}
                </div>
              </AppearanceGroup>
            </>
          )}

          {tab === AppearanceTab.Motion && (
            <>
              <AppearanceGroup title={t('a11y.motion')} hint={t('a11y.motion.hint')}>
                <UiSegmented label={t('a11y.motion')} value={d.motion} onChange={(v) => a.setDisplay('motion', v)} options={options(MOTION_CHOICES)} />
              </AppearanceGroup>
              <AppearanceGroup title={t('a11y.sound')}>
                <UiToggle label={t('a11y.sound')} hint={t('a11y.sound.hint')} checked={a.sound} onChange={a.setSound} />
              </AppearanceGroup>
            </>
          )}
        </UiTabs>
      </div>
    </UiDialog>
  );
}
