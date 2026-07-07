import { useState } from 'react';
import { useParams } from 'react-router';
import { useNavigate } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { Rocket, CheckCircle2, Activity as ActivityIcon, ArrowRight, Trophy } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Production Deployment', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Execute zero-downtime blue-green deployment to production cluster.' },
  { id: 'a2', name: 'Post-Deployment Verification', status: 'completed', assignee: 'QA Lead – Emily Rodriguez', description: 'Execute smoke and sanity checks against the live production environment.' },
  { id: 'a3', name: 'Monitoring & Alerting Activation', status: 'completed', assignee: 'DevOps – David Kumar', description: 'Activate all production monitoring dashboards and alerting rules.' },
  { id: 'a4', name: 'Hypercare Support Initiation', status: 'completed', assignee: 'Support Team', description: 'Begin 2-week hypercare period with enhanced monitoring and rapid response SLA.' },
  { id: 'a5', name: 'Legacy System Decommission Plan', status: 'in-progress', assignee: 'PM – Pramod Nair', description: 'Document and schedule decommissioning of legacy application infrastructure.' },
  { id: 'a6', name: 'Project Closure & Retrospective', status: 'pending', assignee: 'PM – Pramod Nair', description: 'Conduct project retrospective, document learnings, and formally close the project.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Production Deployment Record', status: 'completed', type: 'document' },
  { id: 'd2', name: 'Post-Deployment Verification Report', status: 'completed', type: 'report' },
  { id: 'd3', name: 'Monitoring Dashboard', status: 'completed', type: 'artifact' },
  { id: 'd4', name: 'Decommission Plan', status: 'in-progress', type: 'document' },
  { id: 'd5', name: 'Project Closure Report', status: 'pending', type: 'report' },
];

const metrics = [
  { label: 'Uptime since Go-Live', value: '99.97%', icon: '⬆️', color: 'text-green-400' },
  { label: 'Avg Response Time', value: '138ms', icon: '⚡', color: 'text-cyan-400' },
  { label: 'Error Rate', value: '0.03%', icon: '🛡️', color: 'text-green-400' },
  { label: 'Active Users', value: '12,450', icon: '👥', color: 'text-blue-400' },
  { label: 'Deployments', value: '3', icon: '🚀', color: 'text-orange-400' },
  { label: 'Incidents', value: '0', icon: '✅', color: 'text-green-400' },
];

export default function GoLive() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="11.0" stageName="Go-Live" stageIcon="🎉"
      stageColor="from-blue-500 to-cyan-500" stageGlow="shadow-blue-500/30"
      borderColor="border-blue-500/30" textColor="text-blue-400" bgColor="bg-blue-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={14} totalStages={15} status="completed" completionPercent={100}
      summary="Production deployment successful. Post-deployment verification completed. Monitoring and alerting configured. Hypercare support initiated. Project closure documentation finalized."
    >
      {/* Celebration banner */}
      <div className="bg-gradient-to-r from-green-500/20 via-emerald-500/10 to-cyan-500/20 border border-green-500/40 rounded-2xl p-6 flex items-center gap-6">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-3xl shadow-xl shadow-green-500/40 flex-shrink-0">🎉</div>
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-green-400 mb-1">Migration Successfully Completed!</h2>
          <p className="text-white/60 text-sm">{project?.name || 'The project'} has been fully migrated to production. All objectives achieved within scope and timeline.</p>
        </div>
        <button onClick={() => navigate('/aaf-migration-expert')}
          className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl font-semibold shadow-lg shadow-green-500/30 flex-shrink-0 text-sm">
          Dashboard <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Live metrics */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><ActivityIcon className="w-5 h-5 text-blue-400" /> Live Production Metrics</h2>
        <div className="grid grid-cols-3 gap-4">
          {metrics.map(m => (
            <div key={m.label} className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-center">
              <div className="text-2xl mb-2">{m.icon}</div>
              <p className={`text-2xl font-black mb-1 ${m.color}`}>{m.value}</p>
              <p className="text-xs text-white/40">{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Rocket className="w-5 h-5 text-blue-400" /> Activities</h2>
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
