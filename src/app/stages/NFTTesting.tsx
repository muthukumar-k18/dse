import { useState } from 'react';
import { useParams } from 'react-router';
import { projectRepository } from '../../utils/projectRepository';
import StagePageLayout, { DeliverableBadge, StatusBadge } from './StagePageLayout';
import type { Activity, Deliverable } from './StagePageLayout';
import { Zap, Activity as ActivityIcon, Shield, TrendingUp, CheckCircle2 } from 'lucide-react';

const activities: Activity[] = [
  { id: 'a1', name: 'Performance Baseline Establishment', status: 'completed', assignee: 'Tech Lead – Sarah Chen', description: 'Establish performance benchmarks from the legacy system as migration targets.' },
  { id: 'a2', name: 'Load Test Configuration', status: 'completed', assignee: 'QA Lead – Emily Rodriguez', description: 'Configure JMeter scripts to simulate 5,000 concurrent users across key journeys.' },
  { id: 'a3', name: 'Load Test Execution', status: 'completed', assignee: 'CI/CD Pipeline', description: 'Execute load tests and collect throughput, latency, and error rate metrics.' },
  { id: 'a4', name: 'Security Penetration Test', status: 'completed', assignee: 'Security Team', description: 'Run OWASP ZAP and manual pen tests against the migrated application.' },
  { id: 'a5', name: 'Scalability Verification', status: 'in-progress', assignee: 'DevOps – David Kumar', description: 'Verify horizontal pod auto-scaling triggers correctly under sustained load.' },
  { id: 'a6', name: 'NFT Report & Sign-off', status: 'pending', assignee: 'Tech Lead – Sarah Chen', description: 'Compile NFT results report and obtain sign-off from tech leadership.' },
];

const deliverables: Deliverable[] = [
  { id: 'd1', name: 'Performance Test Report', status: 'completed', type: 'report' },
  { id: 'd2', name: 'Security Scan Report', status: 'completed', type: 'report' },
  { id: 'd3', name: 'Scalability Test Results', status: 'in-progress', type: 'report' },
  { id: 'd4', name: 'NFT Sign-off', status: 'pending', type: 'approval' },
];

const perfMetrics = [
  { metric: 'Avg Response Time', value: '142ms', target: '<200ms', pass: true },
  { metric: 'P99 Latency', value: '387ms', target: '<500ms', pass: true },
  { metric: 'Throughput', value: '4,850 req/s', target: '>4,000 req/s', pass: true },
  { metric: 'Error Rate', value: '0.08%', target: '<0.5%', pass: true },
  { metric: 'CPU Utilisation (peak)', value: '78%', target: '<85%', pass: true },
  { metric: 'Memory Usage (peak)', value: '6.2 GB', target: '<8 GB', pass: true },
];

export default function NFTTesting() {
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <StagePageLayout
      stageId="8.4" stageName="NFT Testing" stageIcon="⚡"
      stageColor="from-purple-500 to-violet-500" stageGlow="shadow-purple-500/30"
      borderColor="border-purple-500/30" textColor="text-purple-400" bgColor="bg-purple-500/10"
      projectId={projectId || '1'} projectName={project?.name || 'Migration Project'}
      stageIndex={11} totalStages={15} status="in-progress" completionPercent={78}
      summary="Non-functional testing completed including performance, security, and scalability tests. Load testing results validated against requirements. Performance benchmarks met."
    >
      {/* Performance metrics */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-purple-400" /> Performance Metrics</h2>
        <div className="grid grid-cols-2 gap-3">
          {perfMetrics.map(m => (
            <div key={m.metric} className={`flex items-center justify-between p-4 rounded-xl border ${m.pass ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
              <div>
                <p className="text-sm font-medium">{m.metric}</p>
                <p className="text-xs text-white/30 mt-0.5">Target: {m.target}</p>
              </div>
              <div className="text-right">
                <p className={`text-lg font-bold ${m.pass ? 'text-green-400' : 'text-red-400'}`}>{m.value}</p>
                <CheckCircle2 className="w-4 h-4 text-green-400 ml-auto mt-0.5" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security findings */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-purple-400" /> Security Scan Summary</h2>
        <div className="grid grid-cols-4 gap-3">
          {[{ label: 'Critical', count: 0, color: 'text-red-400 border-red-500/20 bg-red-500/5' },
            { label: 'High', count: 1, color: 'text-orange-400 border-orange-500/20 bg-orange-500/5' },
            { label: 'Medium', count: 3, color: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5' },
            { label: 'Low', count: 7, color: 'text-white/50 border-white/10 bg-white/[0.02]' }].map(s => (
            <div key={s.label} className={`text-center p-4 rounded-xl border ${s.color}`}>
              <p className="text-2xl font-black">{s.count}</p>
              <p className="text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-green-500/5 border border-green-500/20 rounded-xl text-sm text-green-300/80">
          ✅ No critical vulnerabilities found. 1 High finding has a mitigation plan in place.
        </div>
      </div>

      {/* Activities */}
      <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
        <h2 className="font-semibold text-lg mb-5 flex items-center gap-2"><Zap className="w-5 h-5 text-purple-400" /> Activities</h2>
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
