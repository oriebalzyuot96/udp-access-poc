import { useState } from 'react';
import { AdminRole } from '../../../core/authz/enums/admin-role.enum';
import { useAdminScope } from '../../../core/authz/hooks/use-admin-scope.hook';
import { AuditKind } from '../../../core/data/enums/audit-kind.enum';
import { FieldClass } from '../../../core/data/enums/field-class.enum';
import { StoreAction } from '../../../core/data/enums/store-action.enum';
import { useAccessStore } from '../../../core/data/providers/AccessStoreProvider';
import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import type { TranslationKey } from '../../../core/i18n/types/translation-key.type';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { IconName, UiBadge, UiButton, UiInlineAlert, UiSection, UiTable, UiTone, useToast } from '../../../shared/ui';
import type { ResourceDetail } from '../interfaces/resource-detail.interface';

interface ClassRow {
  id: string;
  name: string;
  fieldClass: FieldClass;
}

const CLASS_LABEL: Record<FieldClass, TranslationKey> = {
  [FieldClass.Public]: 'dataClass.public',
  [FieldClass.Internal]: 'dataClass.internal',
  [FieldClass.Personal]: 'dataClass.personal',
  [FieldClass.Sensitive]: 'dataClass.sensitive',
};
const CLASS_TONE: Record<FieldClass, UiTone> = {
  [FieldClass.Public]: UiTone.Success,
  [FieldClass.Internal]: UiTone.Neutral,
  [FieldClass.Personal]: UiTone.Info,
  [FieldClass.Sensitive]: UiTone.Warning,
};

/**
 * The data classes of a resource (FRS-UDP-UM UM-FR-046, SRS-SS-IAMAUTH FR-DP-01, SRS-SS-AUTHZ AS-FLD-04): every
 * attribute and field is public, internal, personal or sensitive, and the domain owner approves the classes.
 */
export function ResourceClassification({ resource }: { resource: ResourceDetail }) {
  const { t, local, formatDate } = useI18n();
  const { person } = useSession();
  const { role, inScope } = useAdminScope();
  const { sel, dispatch } = useAccessStore();
  const { notify } = useToast();
  const [approvedNow, setApprovedNow] = useState<string | null>(null);
  const rows: ClassRow[] = [
    ...resource.attributes.map((a) => ({ id: `a-${a.key}`, name: a.key, fieldClass: resource.publicReference ? FieldClass.Public : FieldClass.Internal })),
    ...resource.fields.map((f) => ({ id: `f-${f.name}`, name: local(f.label), fieldClass: f.fieldClass })),
  ];
  const approval = resource.classification ?? (approvedNow && person ? { approvedBy: person.id, approvedAt: approvedNow } : null);
  const approver = approval ? sel.findPerson(approval.approvedBy) : undefined;
  const mayApprove = !approval && !!person && role === AdminRole.DomainOwner && inScope(resource.domain);

  const approve = (): void => {
    if (!person) return;
    const at = new Date().toISOString();
    setApprovedNow(at.slice(0, 10));
    dispatch({ type: StoreAction.Audit, event: { at, kind: AuditKind.DataClassesApproved, actorId: person.id, subject: resource.key, detail: `${rows.length}` } });
    notify(t('dataClass.approved'), UiTone.Success);
  };

  return (
    <UiSection card icon={IconName.Shield} title={t('dataClass.title')} lead={t('dataClass.lead')}>
      {approval ? (
        <UiInlineAlert tone={UiTone.Success}>{t('dataClass.approvedBy', { name: approver ? local(approver.name) : approval.approvedBy, date: formatDate(approval.approvedAt) })}</UiInlineAlert>
      ) : (
        <UiInlineAlert tone={UiTone.Warning}>{t('dataClass.waiting')}</UiInlineAlert>
      )}
      {mayApprove && <div className="u-cluster"><UiButton icon={IconName.Check} onClick={approve}>{t('dataClass.approve')}</UiButton></div>}
      {rows.length === 0 ? (
        <p className="u-muted">{t('dataClass.none')}</p>
      ) : (
        <UiTable<ClassRow>
          caption={t('dataClass.table')}
          rows={rows}
          rowKey={(r) => r.id}
          columns={[
            { id: 'name', header: t('dataClass.col.name'), rowHeader: true, primary: true, cell: (r) => r.name },
            { id: 'class', header: t('dataClass.col.class'), cell: (r) => <UiBadge tone={CLASS_TONE[r.fieldClass]}>{t(CLASS_LABEL[r.fieldClass])}</UiBadge> },
          ]}
        />
      )}
      <p className="u-muted">{t('dataClass.export')}</p>
    </UiSection>
  );
}
