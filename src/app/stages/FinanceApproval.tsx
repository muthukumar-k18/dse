import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { DollarSign, CheckCircle2, Clock, FileText, AlertTriangle, TrendingUp } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Budget Proposal Submission', status: 'completed', assignee: 'PM – Pramod Nair', description: 'Submit detailed budget proposal including resource costs, infrastructure, and tooling.' },
  { id: 'a2', name: 'Finance Department Review', status: 'completed', assignee: 'Finance Team', description: 'Finance department validates cost estimates against department budgets.' },
  { id: 'a3', name: 'CFO Approval', status: 'in-progress', assignee: 'CFO Office', description: 'Final sign-off from CFO for migration budget allocation.' },
  { id: 'a4', name: 'Purchase Order Creation', status: 'pending', assignee: 'Procurement Team', description: 'Raise POs for vendor contracts and tooling licences.' },
  { id: 'a5', name: 'Budget Tracking Setup', status: 'pending', assignee: 'Finance Analyst', description: 'Configure budget tracking dashboards and monthly reporting cadence.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Approved Budget Document', status: 'in-progress', type: 'approval' },
  { id: 'd2', name: 'Purchase Orders', status: 'pending', type: 'document' },
  { id: 'd3', name: 'Budget Baseline Report', status: 'pending', type: 'report' },
  { id: 'd4', name: 'Cost Centre Allocation', status: 'pending', type: 'artifact' },
];

const budgetItems = [
  { category: 'Human Resources', allocated: 280000, spent: 0, currency: 'USD' },
  { category: 'Cloud Infrastructure', allocated: 45000, spent: 0, currency: 'USD' },
  { category: 'Tooling & Licences', allocated: 28000, spent: 12000, currency: 'USD' },
  { category: 'Vendor Contracts', allocated: 95000, spent: 0, currency: 'USD' },
  { category: 'Training & Enablement', allocated: 12000, spent: 3500, currency: 'USD' },
];

export default function FinanceApproval() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);
  const total = budgetItems.reduce((s, b) => s + b.allocated, 0);
  const spent = budgetItems.reduce((s, b) => s + b.spent, 0);

  return (
    <StagePageLayout
      stageId="6.1" stageName="Finance Approval" stageIcon="💰"
      stageColor="from-green-500 to-lime-500" stageGlow="shadow-green-500/30"
      borderColor="border-green-500/30" textColor="text-green-400" bgColor="bg-green-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={4} totalStages={15} status="in-progress" completionPercent={28}
      summary="Financial approval obtained from finance department. Purchase orders created. Budget tracking mechanisms established. Cost baseline documented for project monitoring."
    >
      {/* Budget Overview */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-green-400" />
          Budget Overview
        </h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Total Budget</p>
            <p className="text-2xl font-bold text-green-400">${total.toLocaleString()}</p>
          </div>
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Spent to Date</p>
            <p className="text-2xl font-bold text-orange-400">${spent.toLocaleString()}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Remaining</p>
            <p className="text-2xl font-bold text-white/80">${(total - spent).toLocaleString()}</p>
          </div>
        </div>
        <div className="space-y-3">
          {budgetItems.map(b => (
            <div key={b.category}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-white/70">{b.category}</span>
                <span className="text-white/50">${b.spent.toLocaleString()} / ${b.allocated.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-lime-500 rounded-full" style={{ width: `${b.allocated > 0 ? (b.spent / b.allocated) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <FileText className="w-5 h-5 text-green-400" />Activities
        </h2>
        <div className="space-y-2">
          {activities.map((act, i) => (
            <div key={act.id} onClick={() => setExpandedActivity(expandedActivity === act.id ? null : act.id)}
              className="border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:border-white/20 transition-all">
              <div className="flex items-center gap-4 p-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${act.status === 'completed' ? 'bg-green-500/20 text-green-400' : act.status === 'in-progress' ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-white/30'}`}>{i + 1}</div>
                <div className="flex-1 min-w-0"><p className="font-medium text-sm">{act.name}</p><p className="text-xs text-white/40 mt-0.5">{act.assignee}</p></div>
                <StatusBadge status={act.status} />
              </div>
              {expandedActivity === act.id && <div className="px-4 pb-4"><p className="text-sm text-white/60 bg-white/5 rounded-lg p-3">{act.description}</p></div>}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-4">Deliverables</h2>
        <div className="grid grid-cols-2 gap-3">{deliverables.map(d => <DeliverableBadge key={d.id} {...d} />)}</div>
      </div>
    </StagePageLayout>
  );
}
