import { useEffect } from 'react';
import '../styles/ui-page-header.scss';
import type { UiPageHeaderProps } from '../interfaces/ui-page-header-props.interface';

/**
 * The page's one h1, laid out like the SRS-SS-AUTHZ Appendix B wireframes: a grey bar with the breadcrumb and the
 * signed-in person, then the title, its help and the lead. It also names the browser tab.
 */
export function UiPageHeader({ title, lead, source, actions, help, documentTitleSuffix, breadcrumb, who }: UiPageHeaderProps) {
  useEffect(() => {
    document.title = `${title} · ${documentTitleSuffix}`;
  }, [title, documentTitleSuffix]);

  return (
    <header className="ui-page-header">
      {(breadcrumb || who) && (
        <div className="ui-page-header__bar">
          {breadcrumb}
          {who && <span className="ui-page-header__who">{who}</span>}
        </div>
      )}
      <div className="ui-page-header__body">
        <div className="ui-page-header__text">
          <div className="ui-page-header__title-row">
            <h1 className="ui-page-header__title">{title}</h1>
            {help}
          </div>
          {lead && <p className="ui-page-header__lead">{lead}</p>}
          {source && <p className="ui-page-header__source"><span dir="ltr">{source}</span></p>}
        </div>
        {actions && <div className="ui-page-header__actions">{actions}</div>}
      </div>
    </header>
  );
}
