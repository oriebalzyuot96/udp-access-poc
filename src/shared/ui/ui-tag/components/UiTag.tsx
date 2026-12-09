import '../styles/ui-tag.scss';

/** A technical identifier (permission key, record ID). Always left-to-right, also in Arabic. */
export function UiTag({ children }: { children: string }) {
  return <code className="ui-tag" dir="ltr">{children}</code>;
}
