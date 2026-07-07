import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { CheckSquare, Shield, FileCheck, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Production Readiness Review', status: 'completed', assignee: 'Tech Lead – Sarah Chen', description: 'Formal review of all production readiness criteria against agreed checklist.' },
  { id: 'a2', name: 'Security Hardening Verification', status: 'completed', assignee: 'Security Team', description: 'Confirm all security hardening requirements applied to production config.' },
  { id: 'a3', name: 'Compliance Validation', status: 'completed', assignee: 'Compliance Officer', description: 'Validate application meets all regulatory and audit requirements.' },
  { id: 'a4', name: 'Rollback Plan Verification', status: 'in-progress', assignee: 'DevOps – David Kumar', description: 'Test and document rollback procedure to ensure rapid recovery if needed.' },
  { id: 'a5', name: 'Go-Live Approval', status: 'pending', assignee: 'Executive Sponsor', description: 'Final executive approval to proceed with production deployment.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Production Readiness Report', status: 'completed', type: 'report' },
  { id: 'd2', name: 'Security Compliance Certificate', status: 'completed', type: 'artifact' },
  { id: 'd3', name: 'Rollback Runbook', status: 'in-progress', type: 'document' },
  { id: 'd4', name: 'Go-Live Approval', status: 'pending', type: 'approval' },
];

const checklistItems = [
  { category: 'Security', items: [
    { name: 'OWASP Top 10 addressed', pass: true },
    { name: 'Secrets in vault (no hardcoded)', pass: true },
    { name: 'TLS 1.3 enforced', pass: true },
    { name: 'WAF rules configured', pass: true },
  ]},
  { category: 'Monitoring', items: [
    { name: 'Application metrics emitted', pass: true },
    { name: 'Alerting thresholds configured', pass: true },
    { name: 'Log aggregation verified', pass: true },
    { name: 'Dashboards created', pass: false },
  ]},
  { category: 'Operations', items: [
    { name: 'Runbook published', pass: true },
    { name: 'On-call rotation set up', pass: true },
    { name: 'Rollback procedure tested', pass: false },
    { name: 'DR plan updated', pass: true },
  ]},
];

export default function Checks() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="10.2" stageName="Production Checks" stageIcon="✔️"
      stageColor="from-indigo-500 to-blue-500" stageGlow="shadow-indigo-500/30"
      borderColor="border-indigo-500/30" textColor="text-indigo-400" bgColor="bg-indigo-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={13} totalStages={15} status="in-progress" completionPercent={92}
      summary="Pre-production checklist completed. Security scan passed. Compliance validation successful. Production readiness review conducted. Go-live approval obtained."
    >
      {/* Checklist */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><CheckSquare className="w-5 h-5 text-indigo-400" /> Production Readiness Checklist</h2>
        <div className="grid grid-cols-3 gap-6">
          {checklistItems.map(cat => (
            <div key={cat.category}>
              <p className="text-xs font-bold uppercase tracking-widest text-white/40 mb-3">{cat.category}</p>
              <div className="space-y-2">
                {cat.items.map(item => (
                  <div key={item.name} className={`flex items-center gap-3 p-2.5 rounded-lg border ${item.pass ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                    {item.pass ? <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" /> : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
                    <span className="text-xs">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><FileCheck className="w-5 h-5 text-indigo-400" /> Activities</h2>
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
