import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { Rocket, Users, Server, GitBranch, CheckCircle2, Clock } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Team Assembly & Kickoff', status: 'completed', assignee: 'PM – Pramod Nair', description: 'Assemble the full migration team and conduct project kickoff meeting.' },
  { id: 'a2', name: 'Development Environment Provisioning', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Provision all dev environments including CI/CD pipelines and tooling.' },
  { id: 'a3', name: 'Repository Clone & Baseline', status: 'completed', assignee: 'Tech Lead – Sarah Chen', description: 'Clone source repositories, create migration branches, and establish baseline.' },
  { id: 'a4', name: 'Access Rights Verification', status: 'in-progress', assignee: 'Security Team', description: 'Verify all team members have correct access to systems and repositories.' },
  { id: 'a5', name: 'Migration Tooling Setup', status: 'in-progress', assignee: 'DevOps – David Kumar', description: 'Install and configure migration tools, static analysis, and transformation agents.' },
  { id: 'a6', name: 'Communication Plan Activation', status: 'pending', assignee: 'PM – Pramod Nair', description: 'Activate weekly status reports, stakeholder updates, and escalation paths.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Team Onboarding Complete', status: 'completed', type: 'artifact' },
  { id: 'd2', name: 'Dev Environment Setup Report', status: 'completed', type: 'report' },
  { id: 'd3', name: 'Repository Access Confirmed', status: 'in-progress', type: 'document' },
  { id: 'd4', name: 'Kickoff Meeting Minutes', status: 'completed', type: 'document' },
];

const envCards = [
  { env: 'Development', status: 'ready', url: 'dev.migration.internal', icon: '💻' },
  { env: 'CI/CD Pipeline', status: 'ready', url: 'jenkins.internal/migration', icon: '⚙️' },
  { env: 'Artifact Registry', status: 'ready', url: 'nexus.internal', icon: '📦' },
  { env: 'Code Analysis', status: 'in-progress', url: 'sonar.internal', icon: '🔍' },
];

export default function InitiationStage() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="7.1" stageName="Initiation" stageIcon="🚀"
      stageColor="from-lime-500 to-yellow-500" stageGlow="shadow-lime-500/30"
      borderColor="border-lime-500/30" textColor="text-lime-400" bgColor="bg-lime-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={5} totalStages={15} status="in-progress" completionPercent={35}
      summary="Migration team assembled and project kickoff completed. Development environments provisioned. Source code repositories cloned and initial technical setup verified."
    >
      {/* Environment Status */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <Server className="w-5 h-5 text-lime-400" /> Environment Status
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {envCards.map(e => (
            <div key={e.env} className={`flex items-center gap-4 p-4 rounded-xl border ${e.status === 'ready' ? 'border-green-500/30 bg-green-500/5' : 'border-orange-500/30 bg-orange-500/5'}`}>
              <span className="text-2xl">{e.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{e.env}</p>
                <p className="text-xs text-white/30 font-mono truncate">{e.url}</p>
              </div>
              {e.status === 'ready' ? <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" /> : <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse flex-shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Users className="w-5 h-5 text-lime-400" /> Migration Team</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: 'Pramod Nair', role: 'Migration Expert / PM', initials: 'PN', color: 'from-orange-500 to-red-500' },
            { name: 'Sarah Chen', role: 'Technical Lead', initials: 'SC', color: 'from-cyan-500 to-blue-500' },
            { name: 'David Kumar', role: 'DevOps Engineer', initials: 'DK', color: 'from-green-500 to-emerald-500' },
            { name: 'Jennifer Martinez', role: 'AFF Stakeholder', initials: 'JM', color: 'from-purple-500 to-violet-500' },
            { name: 'Michael Torres', role: 'Senior Developer', initials: 'MT', color: 'from-pink-500 to-rose-500' },
            { name: 'Emily Rodriguez', role: 'QA Engineer', initials: 'ER', color: 'from-yellow-500 to-amber-500' },
          ].map(m => (
            <div key={m.name} className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/10 rounded-xl">
              <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${m.color} flex items-center justify-center text-xs font-bold flex-shrink-0`}>{m.initials}</div>
              <div className="min-w-0"><p className="text-sm font-medium truncate">{m.name}</p><p className="text-xs text-white/40 truncate">{m.role}</p></div>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Rocket className="w-5 h-5 text-lime-400" /> Activities</h2>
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
