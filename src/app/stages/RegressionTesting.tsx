import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { RefreshCw, CheckCircle2, XCircle, BarChart3, Download } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Regression Suite Preparation', status: 'completed', assignee: 'QA Lead – Emily Rodriguez', description: 'Configure and validate all 1,847 regression test cases for execution.' },
  { id: 'a2', name: 'Automated Regression Run', status: 'completed', assignee: 'CI/CD Pipeline', description: 'Execute the full automated regression suite in parallel across test nodes.' },
  { id: 'a3', name: 'Failure Analysis', status: 'completed', assignee: 'QA Team', description: 'Analyse all test failures, distinguish genuine defects from test data issues.' },
  { id: 'a4', name: 'Critical Path Verification', status: 'completed', assignee: 'Tech Lead – Sarah Chen', description: 'Manually verify all business-critical user journeys end-to-end.' },
  { id: 'a5', name: 'Defect Fix & Retest', status: 'in-progress', assignee: 'Dev Team', description: 'Fix identified defects and re-execute impacted test scenarios.' },
  { id: 'a6', name: 'Regression Sign-off', status: 'pending', assignee: 'QA Lead – Emily Rodriguez', description: 'Formal sign-off that regression has passed acceptance criteria.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Regression Test Report', status: 'completed', type: 'report' },
  { id: 'd2', name: 'Failure Analysis Document', status: 'completed', type: 'document' },
  { id: 'd3', name: 'Retest Results', status: 'in-progress', type: 'report' },
  { id: 'd4', name: 'Regression Sign-off', status: 'pending', type: 'approval' },
];

const suites = [
  { name: 'Account Management', total: 342, passed: 342, failed: 0 },
  { name: 'Payment Processing', total: 287, passed: 279, failed: 8 },
  { name: 'Reporting & Analytics', total: 215, passed: 215, failed: 0 },
  { name: 'User Authentication', total: 198, passed: 198, failed: 0 },
  { name: 'API Integration', total: 456, passed: 445, failed: 11 },
  { name: 'Notifications', total: 349, passed: 349, failed: 0 },
];

export default function RegressionTesting() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);
  const totalTests = suites.reduce((s, t) => s + t.total, 0);
  const totalPassed = suites.reduce((s, t) => s + t.passed, 0);

  return (
    <StagePageLayout
      stageId="8.3" stageName="Regression Testing" stageIcon="🔄"
      stageColor="from-pink-500 to-purple-500" stageGlow="shadow-pink-500/30"
      borderColor="border-pink-500/30" textColor="text-pink-400" bgColor="bg-pink-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={10} totalStages={15} status="in-progress" completionPercent={71}
      summary="Comprehensive regression test suite executed. All critical and high priority test cases passed. Defects logged, triaged, and resolved. Test reports generated and reviewed."
    >
      {/* Overall stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Tests', value: totalTests, color: 'text-white' },
          { label: 'Passed', value: totalPassed, color: 'text-green-400' },
          { label: 'Failed', value: totalTests - totalPassed, color: 'text-red-400' },
        ].map(s => (
          <div key={s.label} className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-5 text-center">
            <p className={`text-3xl font-black mb-1 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-white/40">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Suite breakdown */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-pink-400" /> Suite Breakdown</h2>
        <div className="space-y-3">
          {suites.map(s => (
            <div key={s.name}>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-white/70">{s.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-green-400">{s.passed} passed</span>
                  {s.failed > 0 && <span className="text-red-400">{s.failed} failed</span>}
                </div>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden flex">
                <div className="h-full bg-green-500 transition-all" style={{ width: `${(s.passed / s.total) * 100}%` }} />
                {s.failed > 0 && <div className="h-full bg-red-500 transition-all" style={{ width: `${(s.failed / s.total) * 100}%` }} />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><RefreshCw className="w-5 h-5 text-pink-400" /> Activities</h2>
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
