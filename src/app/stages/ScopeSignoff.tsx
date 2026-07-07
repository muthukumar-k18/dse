import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { CheckCircle2, Clock, FileSignature, Users, AlertTriangle, Download } from 'lucide-react';

const STAGE_ID = '4.2';
const STAGE_NAME = 'Scope Sign-off';
const STAGE_ICON = '✍️';
const STAGE_INDEX = 1;

const activities: Activity[] = [
  { id: 'a1', name: 'Distribute Scope Document to Stakeholders', status: 'completed', assignee: 'PM – Pramod Nair', description: 'Send finalized scope document to all stakeholder groups for review.' },
  { id: 'a2', name: 'Business User Sign-off', status: 'completed', assignee: 'Business Owner – Robert Chen', description: 'Obtain formal sign-off from business owner confirming scope alignment.' },
  { id: 'a3', name: 'AFF Lead Approval', status: 'in-progress', assignee: 'AFF Lead – Jennifer Martinez', description: 'Technical lead reviews scope boundaries and migration assumptions.' },
  { id: 'a4', name: 'Vendor Representative Approval', status: 'pending', assignee: 'Vendor Rep – Samantha Williams', description: 'Third-party vendor confirms resource availability and contractual scope.' },
  { id: 'a5', name: 'Change Control Process Setup', status: 'pending', assignee: 'PM – Pramod Nair', description: 'Establish formal change control board and register scope change procedures.' },
  { id: 'a6', name: 'Final Scope Baseline', status: 'pending', assignee: 'All Stakeholders', description: 'Lock scope baseline in project tracking system and archive signed documents.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Signed Scope Document', status: 'completed', type: 'approval' },
  { id: 'd2', name: 'Stakeholder Sign-off Matrix', status: 'in-progress', type: 'document' },
  { id: 'd3', name: 'Change Control Register', status: 'pending', type: 'document' },
  { id: 'd4', name: 'Scope Baseline Certificate', status: 'pending', type: 'artifact' },
];

const approvers = [
  { name: 'Robert Chen', role: 'Business Owner', division: 'Business Operations', status: 'approved', date: '2026-03-01' },
  { name: 'Jennifer Martinez', role: 'AFF Lead', division: 'Technology', status: 'reviewing', date: null },
  { name: 'Samantha Williams', role: 'Vendor Rep', division: 'External Partner', status: 'pending', date: null },
  { name: 'Pramod Nair', role: 'Migration Expert', division: 'Platform Engineering', status: 'approved', date: '2026-02-28' },
];

export default function ScopeSignoff() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId={STAGE_ID} stageName={STAGE_NAME} stageIcon={STAGE_ICON}
      stageColor="from-cyan-500 to-teal-500" stageGlow="shadow-cyan-500/30"
      borderColor="border-cyan-500/30" textColor="text-cyan-400" bgColor="bg-cyan-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={STAGE_INDEX} totalStages={15}
      status="in-progress" completionPercent={35}
      summary="Scope document reviewed and approved by all stakeholders. Change control process established. Migration boundaries and exclusions clearly defined and documented."
    >
      {/* Approver Status Panel */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-400" />
          Approver Status
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {approvers.map(a => (
            <div key={a.name} className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
              a.status === 'approved' ? 'border-green-500/30 bg-green-500/5' :
              a.status === 'reviewing' ? 'border-orange-500/30 bg-orange-500/5' :
              'border-white/10 bg-white/[0.02]'
            }`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                a.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                a.status === 'reviewing' ? 'bg-orange-500/20 text-orange-400' :
                'bg-white/10 text-white/40'
              }`}>
                {a.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{a.name}</p>
                <p className="text-xs text-white/40">{a.role} · {a.division}</p>
              </div>
              <div className="text-right">
                {a.status === 'approved' && <><CheckCircle2 className="w-5 h-5 text-green-400 ml-auto" /><p className="text-[10px] text-white/30 mt-0.5">{a.date}</p></>}
                {a.status === 'reviewing' && <div className="flex flex-col items-end gap-1"><div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" /><p className="text-[10px] text-orange-400">Reviewing</p></div>}
                {a.status === 'pending' && <Clock className="w-4 h-4 text-white/30 ml-auto" />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-cyan-400" />
          Activities
        </h2>
        <div className="space-y-2">
          {activities.map((act, i) => (
            <div key={act.id} onClick={() => setExpandedActivity(expandedActivity === act.id ? null : act.id)}
              className="border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:border-white/20 transition-all">
              <div className="flex items-center gap-4 p-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  act.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                  act.status === 'in-progress' ? 'bg-orange-500/20 text-orange-400' :
                  'bg-white/5 text-white/30'
                }`}>{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{act.name}</p>
                  <p className="text-xs text-white/40 mt-0.5">{act.assignee}</p>
                </div>
                <StatusBadge status={act.status} />
              </div>
              {expandedActivity === act.id && (
                <div className="px-4 pb-4 pt-0">
                  <p className="text-sm text-white/60 bg-white/5 rounded-lg p-3">{act.description}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Deliverables */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2">
          <Download className="w-5 h-5 text-cyan-400" />
          Deliverables
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {deliverables.map(d => <DeliverableBadge key={d.id} {...d} />)}
        </div>
      </div>
    </StagePageLayout>
  );
}
