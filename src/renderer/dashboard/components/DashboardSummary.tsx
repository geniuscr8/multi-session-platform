import { AppWindow, FolderOpen, Pin, Users } from 'lucide-preact';
import type { Account, Group } from '../../../shared/types.js';
import { groupSegments, healthSegments } from '../dashboardData.js';
import { BarChart } from './BarChart.js';
import { ChartLegend, DonutChart } from './DonutChart.js';
import { StatCard } from './StatCard.js';

interface DashboardSummaryProps {
  accounts: Account[];
  groups: Group[];
  openSessions: number;
}

export function DashboardSummary({ accounts, groups, openSessions }: DashboardSummaryProps) {
  const pinned = accounts.filter((account) => account.pinned).length;
  const health = healthSegments(accounts);
  const byGroup = groupSegments(accounts, groups);

  return (
    <section class="summary" aria-label="Overview">
      <div class="stat-grid">
        <StatCard icon={<Users size={16} />} label="Accounts" value={accounts.length} />
        <StatCard icon={<AppWindow size={16} />} label="Open sessions" value={openSessions} />
        <StatCard icon={<Pin size={16} />} label="Pinned" value={pinned} />
        <StatCard icon={<FolderOpen size={16} />} label="Groups" value={groups.length} />
      </div>
      <div class="chart-grid">
        <article class="panel">
          <h2 class="panel-title">Session health</h2>
          <div class="donut-wrap">
            <DonutChart
              segments={health}
              centerValue={accounts.length}
              centerLabel="accounts"
            />
            {health.length > 0 ? <ChartLegend segments={health} /> : <p class="muted">No data yet.</p>}
          </div>
        </article>
        <article class="panel">
          <h2 class="panel-title">Accounts by group</h2>
          <BarChart segments={byGroup} />
        </article>
      </div>
    </section>
  );
}
