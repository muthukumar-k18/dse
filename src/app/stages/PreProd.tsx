import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { Server, Users, CheckCircle2, ClipboardList, Shield } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Pre-Prod Environment Provisioning', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Provision production-equivalent infrastructure for pre-prod validation.' },
  { id: 'a2', name: 'Production Data Subset Migration', status: 'completed', assignee: 'DBA Team', description: 'Migrate anonymised production data sample to pre-prod environment.' },
  { id: 'a3', name: 'Pre-Prod Deployment', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Deploy release candidate to pre-prod via controlled deployment pipeline.' },
  { id: 'a4', name: 'Final Integration Testing', status: 'completed', assignee: 'QA Team', description: 'Execute full integration test suite against pre-prod environment.' },
  { id: 'a5', name: 'UAT Execution', status: 'in-progress', assignee: 'Business Stakeholders', description: 'Business users execute UAT scenarios to validate functional requirements.' },
  { id: 'a6', name: 'UAT Sign-off', status: 'pending', assignee: 'Business Owner – Robert Chen', description: 'Business owner signs off confirming UAT acceptance criteria met.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Pre-Prod Deployment Record', status: 'completed', type: 'document' },
  { id: 'd2', name: 'Integration Test Results', status: 'completed', type: 'report' },
  { id: 'd3', name: 'UAT Test Evidence', status: 'in-progress', type: 'report' },
  { id: 'd4', name: 'UAT Sign-off Certificate', status: 'pending', type: 'approval' },
];

const uatScenarios = [
  { id: 'UAT-01', scenario: 'End-to-end account creation and activation', status: 'pass', executedBy: 'Robert Chen' },
  { id: 'UAT-02', scenario: 'Payment processing with multiple currencies', status: 'pass', executedBy: 'Sarah Johnson' },
  { id: 'UAT-03', scenario: 'Monthly statement generation and download', status: 'pass', executedBy: 'Robert Chen' },
  { id: 'UAT-04', scenario: 'Bulk transaction import via CSV', status: 'fail', executedBy: 'Sarah Johnson' },
  { id: 'UAT-05', scenario: 'Role-based access control validation', status: 'pending', executedBy: '-' },
  { id: 'UAT-06', scenario: 'Regulatory compliance reporting', status: 'pending', executedBy: '-' },
];

export default function PreProd() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="9.2" stageName="Pre-Production" stageIcon="🎪"
      stageColor="from-violet-500 to-indigo-500" stageGlow="shadow-violet-500/30"
      borderColor="border-violet-500/30" textColor="text-violet-400" bgColor="bg-violet-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={12} totalStages={15} status="in-progress" completionPercent={85}
      summary="Pre-production deployment completed. Production-like environment validation successful. Final integration testing performed. UAT sign-off obtained from business stakeholders."
    >
      {/* UAT Scenarios */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><ClipboardList className="w-5 h-5 text-violet-400" /> UAT Scenarios</h2>
        <div className="space-y-2">
          {uatScenarios.map(s => (
            <div key={s.id} className="flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all">
              <span className="text-xs font-mono text-white/30 w-16">{s.id}</span>
              <span className="flex-1 text-sm">{s.scenario}</span>
              <span className="text-xs text-white/40">{s.executedBy}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'pass' ? 'bg-green-500/20 text-green-400' : s.status === 'fail' ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/40'}`}>{s.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Server className="w-5 h-5 text-violet-400" /> Activities</h2>
        <div className="space-y-2">
          {activities.map((act, i) => (
            <div key={act.id} onClick={() => setExpanded(expanded === act.id ? null : act.id)}
              className="border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:border-white/20 transition-all">
              <div className="flex items-center gap-4 p-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${act.status === 'completed' ? 'bg-green-500/20 text-green-400' : act.status === 'in-progress' ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-white/30'}`}>{i + 1}</div>
                <div className="flex-1 min-w-0"><p className="font-medium text-sm">{act.name}</p><p className="text-xs text-white/40 mt-0.5">{act.assignee}</p></div>
                <StatusBadge status={act.status} />
              </div>
              {expanded === act.id && <div className="px-4 pb-4"><p className="text-sm text-white/60 bg-white/5 rounded-lg p-3">{act.description}</p></div>}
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
