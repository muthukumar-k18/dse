import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { Server, CheckCircle2, XCircle, AlertTriangle, Terminal, GitBranch } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Build Migrated Artefact', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Compile and package the migrated codebase into deployable artefacts.' },
  { id: 'a2', name: 'Deploy to DEV Environment', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Deploy application artefact to the development Kubernetes cluster.' },
  { id: 'a3', name: 'Smoke Test Execution', status: 'completed', assignee: 'QA – Emily Rodriguez', description: 'Run smoke test suite to verify basic application functionality post-deploy.' },
  { id: 'a4', name: 'Integration Verification', status: 'in-progress', assignee: 'Tech Lead – Sarah Chen', description: 'Verify all downstream service integrations are functioning correctly.' },
  { id: 'a5', name: 'Developer Walkthrough', status: 'in-progress', assignee: 'Dev Team', description: 'Development team validates migrated code paths and functionality.' },
  { id: 'a6', name: 'DEV Sign-off', status: 'pending', assignee: 'Tech Lead – Sarah Chen', description: 'Technical lead signs off on DEV deployment readiness for QA promotion.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Build Artefact v1.0', status: 'completed', type: 'artifact' },
  { id: 'd2', name: 'Smoke Test Report', status: 'completed', type: 'report' },
  { id: 'd3', name: 'Integration Test Results', status: 'in-progress', type: 'report' },
  { id: 'd4', name: 'DEV Deployment Sign-off', status: 'pending', type: 'approval' },
];

const deployChecks = [
  { name: 'Application Starts', status: 'pass' },
  { name: 'Health Endpoint Responds', status: 'pass' },
  { name: 'Database Connectivity', status: 'pass' },
  { name: 'Message Queue Connection', status: 'pass' },
  { name: 'External API Integration', status: 'warn' },
  { name: 'Authentication Service', status: 'pass' },
  { name: 'Logging & Metrics', status: 'pass' },
  { name: 'Config Map Loading', status: 'fail' },
];

export default function DevDeployment() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);
  const passed = deployChecks.filter(c => c.status === 'pass').length;

  return (
    <StagePageLayout
      stageId="8.1" stageName="Dev Deployment" stageIcon="💻"
      stageColor="from-orange-500 to-red-500" stageGlow="shadow-orange-500/30"
      borderColor="border-orange-500/30" textColor="text-orange-400" bgColor="bg-orange-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={8} totalStages={15} status="in-progress" completionPercent={57}
      summary="Migrated code deployed to development environment. Initial smoke tests passed. Development team validation completed. Integration with dependent systems verified."
    >
      {/* Deployment Checks */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-lg flex items-center gap-2"><Server className="w-5 h-5 text-orange-400" /> Deployment Health Checks</h2>
          <span className="text-sm text-white/50">{passed}/{deployChecks.length} passed</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {deployChecks.map(c => (
            <div key={c.name} className={`flex items-center gap-3 p-3 rounded-xl border ${c.status === 'pass' ? 'border-green-500/20 bg-green-500/5' : c.status === 'warn' ? 'border-yellow-500/20 bg-yellow-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
              {c.status === 'pass' && <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />}
              {c.status === 'warn' && <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />}
              {c.status === 'fail' && <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
              <span className="text-sm">{c.name}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-xs space-y-1">
          <p className="text-green-400">&gt; kubectl rollout status deployment/migration-app -n dev</p>
          <p className="text-white/60">Waiting for deployment "migration-app" rollout to finish...</p>
          <p className="text-green-400">deployment "migration-app" successfully rolled out</p>
          <p className="text-yellow-400">&gt; WARNING: ConfigMap \'app-config\' version mismatch detected</p>
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Terminal className="w-5 h-5 text-orange-400" /> Activities</h2>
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
