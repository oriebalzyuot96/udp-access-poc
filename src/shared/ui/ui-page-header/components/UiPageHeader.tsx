import { useEffect } from 'react';
import '../styles/ui-page-header.scss';
import type { UiPageHeaderProps } from '../interfaces/ui-page-header-props.interface';

/** The page's one h1. It also names the browser tab. */
export function UiPageHeader({ title, lead, source, actions, help, documentTitleSuffix }: UiPageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · ${documentTitleSuffix}`;
  }, [title, documentTitleSuffix]);

  return (
    <header className="ui-page-header">
      <div className="ui-page-header__text">
        {source && <p className="ui-page-header__source"><span dir="ltr">{source}</span></p>}
        <div className="ui-page-header__title-row">
          <h1 className="ui-page-header__title">{title}</h1>
          {help}
        </div>
        {lead && <p className="ui-page-header__lead">{lead}</p>}
      </div>
      {actions && <div className="ui-page-header__actions">{actions}</div>}
    </header>
  );
}
