import { useI18n } from '../../../core/i18n/providers/I18nProvider';
import { RoutePath } from '../../../core/routes/enums/route-path.enum';
import { useSession } from '../../../core/session/providers/SessionProvider';
import { canSeePage } from '../../../core/authz/utils/page-access.util';
import { IconName, UiLoader } from '../../../shared/ui';
import { useHomeDashboard } from '../hooks/use-home-dashboard.hook';
import { DashBars } from './DashBars';
import { DashCard } from './DashCard';
import { DashColumns } from './DashColumns';
import { DashRing } from './DashRing';
import { DashSegments } from './DashSegments';
import '../styles/home-dashboard.scss';

/** Access at a glance on the admin home (B-02): each card shows only if the admin may open the page behind it. */
export function HomeDashboard() {
  const { t } = useI18n();
  const { person } = useSession();
  const d = useHomeDashboard();
  const may = (p: RoutePath): boolean => canSeePage(p, person);
  const loading = <UiLoader label={t('dash.loading')} />;

  if (![RoutePath.People, RoutePath.Approvals, RoutePath.Reports].some(may)) return null;
  return (
    <section className="dash" aria-labelledby="dash-title">
      <header className="dash__head">
        <h2 id="dash-title" className="dash__title">{t('dash.title')}</h2>
        <p className="dash__lead">{t('dash.lead')}</p>
      </header>
      <div className="dash__grid">
        {may(RoutePath.People) && <DashRing value={d.healthy} total={d.staff} />}
        {may(RoutePath.People) && (
          <DashCard wide title={t('dash.people')} lead={t('dash.peopleLead')} icon={IconName.Users} to={RoutePath.People} rows={d.people}>
            <DashSegments items={d.people} />
          </DashCard>
        )}
        {may(RoutePath.Approvals) && (
          <DashCard title={t('dash.approvals')} lead={t('dash.approvalsLead')} icon={IconName.Inbox} to={RoutePath.Approvals} rows={d.approvals}>
            <DashBars items={d.approvals} empty={t('dash.approvalsEmpty')} />
          </DashCard>
        )}
        {may(RoutePath.People) && (
          <DashCard title={t('dash.domains')} lead={t('dash.domainsLead')} icon={IconName.Layers} to={RoutePath.Roles} rows={d.domains}>
            <DashBars items={d.domains} empty={t('dash.noData')} />
          </DashCard>
        )}
        {may(RoutePath.Reports) && (
          <DashCard title={t('dash.denials')} lead={t('dash.denialsLead')} icon={IconName.Shield} to={RoutePath.Reports} rows={d.denials ?? []}>
            {d.denials ? <DashColumns items={d.denials} empty={t('dash.noDenials')} /> : loading}
          </DashCard>
        )}
        {may(RoutePath.Reports) && (
          <DashCard title={t('dash.dormant')} lead={t('dash.dormantLead')} icon={IconName.Clock} to={RoutePath.Reports} rows={d.dormant ?? []}>
            {d.dormant ? <DashBars ordinal items={d.dormant} empty={t('dash.noData')} /> : loading}
          </DashCard>
        )}
      </div>
    </section>
  );
}
