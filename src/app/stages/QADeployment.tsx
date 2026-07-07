import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { FlaskConical, CheckCircle2, XCircle, BarChart3 } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'QA Environment Provisioning', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Provision QA Kubernetes cluster with production-equivalent configuration.' },
  { id: 'a2', name: 'Test Data Migration', status: 'completed', assignee: 'QA Lead – Emily Rodriguez', description: 'Migrate anonymised production data snapshot into QA environment.' },
  { id: 'a3', name: 'QA Deployment', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Deploy v1.0 artefact to QA environment via CI/CD pipeline.' },
  { id: 'a4', name: 'Functional Test Execution', status: 'in-progress', assignee: 'QA Team', description: 'Execute the full functional test suite across all modules.' },
  { id: 'a5', name: 'Defect Triage', status: 'in-progress', assignee: 'QA Lead – Emily Rodriguez', description: 'Triage discovered defects, assign severity, and track fixes.' },
  { id: 'a6', name: 'QA Sign-off', status: 'pending', assignee: 'QA Lead – Emily Rodriguez', description: 'QA lead certifies environment is ready for regression testing.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'QA Environment Setup Report', status: 'completed', type: 'report' },
  { id: 'd2', name: 'Test Data Migration Log', status: 'completed', type: 'document' },
  { id: 'd3', name: 'Functional Test Results', status: 'in-progress', type: 'report' },
  { id: 'd4', name: 'Defect Register', status: 'in-progress', type: 'document' },
  { id: 'd5', name: 'QA Deployment Sign-off', status: 'pending', type: 'approval' },
];

const testStats = [
  { label: 'Total Tests', value: 847, color: 'text-white' },
  { label: 'Passed', value: 721, color: 'text-green-400' },
  { label: 'Failed', value: 43, color: 'text-red-400' },
  { label: 'Blocked', value: 83, color: 'text-yellow-400' },
];

const defects = [
  { id: 'DEF-001', title: 'Payment API returns 500 on retry', severity: 'Critical', status: 'Open' },
  { id: 'DEF-002', title: 'User session timeout not propagated', severity: 'High', status: 'In Fix' },
  { id: 'DEF-003', title: 'Date formatting mismatch in reports', severity: 'Medium', status: 'Open' },
  { id: 'DEF-004', title: 'Pagination offset incorrect on search', severity: 'Low', status: 'Closed' },
];

export default function QADeployment() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="8.2" stageName="QA Deployment" stageIcon="🧪"
      stageColor="from-red-500 to-pink-500" stageGlow="shadow-red-500/30"
      borderColor="border-red-500/30" textColor="text-red-400" bgColor="bg-red-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={9} totalStages={15} status="in-progress" completionPercent={64}
      summary="Application deployed to QA environment. Test data migration completed. QA team access provisioned. Test execution environment fully configured and validated."
    >
      {/* Test stats */}
      <div className="grid grid-cols-4 gap-4">
        {testStats.map(s => (
          <div key={s.label} className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-5 text-center">
            <p className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-white/40">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <div className="flex justify-between text-sm mb-3">
          <span className="text-white/60">Test Execution Progress</span>
          <span className="font-bold text-red-400">{Math.round(721/847*100)}%</span>
        </div>
        <div className="h-3 bg-white/10 rounded-full overflow-hidden mb-3">
          <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500" style={{ width: `${Math.round(721/847*100)}%` }} />
        </div>
        <div className="flex gap-4 text-xs">
          <span className="text-green-400">■ Passed: 721</span>
          <span className="text-red-400">■ Failed: 43</span>
          <span className="text-yellow-400">■ Blocked: 83</span>
        </div>
      </div>

      {/* Defect register */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-red-400" /> Defect Register</h2>
        <div className="space-y-2">
          {defects.map(d => (
            <div key={d.id} className="flex items-center gap-4 p-3 rounded-xl border border-white/10 hover:border-white/20 transition-all">
              <span className="font-mono text-xs text-white/40 w-20">{d.id}</span>
              <span className="flex-1 text-sm">{d.title}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${d.severity === 'Critical' ? 'bg-red-500/20 text-red-400 border-red-500/30' : d.severity === 'High' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' : d.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-white/10 text-white/50 border-white/10'}`}>{d.severity}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${d.status === 'Closed' ? 'bg-green-500/20 text-green-400' : d.status === 'In Fix' ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-white/50'}`}>{d.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><FlaskConical className="w-5 h-5 text-red-400" /> Activities</h2>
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
