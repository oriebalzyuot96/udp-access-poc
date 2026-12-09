import type { ReactNode } from 'react';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { cx, UiPageHeader } from '../../../shared/ui';
import { localizeSource } from '../utils/localize-source.util';
import '../styles/page.scss';
import { PageWidth } from '../enums/page-width.enum';
import type { PageProps } from '../interfaces/page-props.interface';
import type { PageSplitProps } from '../interfaces/page-split-props.interface';

/** Every page: its gutter, its width and its one h1. */
export function Page({ title, lead, source, actions, width = PageWidth.Wide, children }: PageProps) {
  const { t } = useI18n();
  return (
    <div className={cx('page', `page--${width}`)}>
      <UiPageHeader title={title} lead={lead} source={source ? localizeSource(source, t) : undefined} actions={actions} documentTitleSuffix={t('app.name')} />
      {children}
    </div>
  );
}

/** Two columns from desktop up: a narrow side and the main content. */
export function PageSplit({ mainFirstOnPhone, children }: PageSplitProps) {
  return <div className={cx('page-split', mainFirstOnPhone && 'page-split--main-first')}>{children}</div>;
}

/** Cards that fill as many columns as fit. */
export function PageGrid({ children, label }: { children: ReactNode; label?: string }) {
  return <ul className="page-grid" aria-label={label}>{children}</ul>;
}
