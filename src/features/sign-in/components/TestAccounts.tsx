import { maskEmiratesIdsIn, UiAvatar, UiAvatarSize, UiItemButton } from '../../../shared/ui';
import type { TestAccountsProps } from '../interfaces/test-accounts-props.interface';

/** Test data the tester can click to fill the form. Labelled as such, apart from the real form. */
export function TestAccounts({ title, lead, accounts }: TestAccountsProps) {
  return (
    <section className="test-accounts" aria-label={title}>
      <h2 className="test-accounts__title">{title}</h2>
      <p className="test-accounts__lead">{lead}</p>
      <ul className="test-accounts__list">
        {accounts.map((a) => (
          <li key={a.id}>
            <UiItemButton className="test-accounts__item" onClick={a.onPick}>
              {a.avatar !== undefined && <UiAvatar name={a.title} src={a.avatar} size={UiAvatarSize.Sm} />}
              <span className="test-accounts__text">
                <span className="test-accounts__name">{a.title}</span>
                {/* NFR-09: an Emirates ID shows its last 4 digits only. */}
                <span className="test-accounts__detail" dir="ltr">{maskEmiratesIdsIn(a.detail)}</span>
              </span>
            </UiItemButton>
          </li>
        ))}
      </ul>
    </section>
  );
}
