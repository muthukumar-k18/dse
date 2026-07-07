import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Clock, CheckCircle2, XCircle, Loader2, FileText, GitCompare, Download, ChevronRight, AlertCircle } from 'lucide-react';
import { projectRepository } from '../utils/projectRepository';
import { orchestrationService, WorkflowStep } from '../utils/orchestrationService';

const PHASE_META = {
  scan: { label: 'Scan', color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', icon: '🔍' },
  plan: { label: 'Plan', color: 'from-purple-500 to-violet-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', icon: '📋' },
  apply: { label: 'Apply', color: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', icon: '⚡' },
  validate: { label: 'Validate', color: 'from-green-500 to-emerald-500', bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-400', icon: '✅' },
};

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function StatusIcon({ status }: { status: WorkflowStep['status'] }) {
  if (status === 'completed') return <CheckCircle2 className="w-5 h-5 text-green-400" />;
  if (status === 'failed') return <XCircle className="w-5 h-5 text-red-400" />;
  if (status === 'running') return <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />;
  if (status === 'skipped') return <AlertCircle className="w-5 h-5 text-white/30" />;
  return <div className="w-5 h-5 rounded-full border-2 border-white/20" />;
}

export default function WorkflowTimeline() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [config, setConfig] = useState(orchestrationService.getConfig(projectId || '1'));
  const [activePhase, setActivePhase] = useState<string>('all');
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  useEffect(() => {
    const id = projectId || '1';
    orchestrationService.seedDemoData(id);
    setSteps(orchestrationService.getSteps(id));
    setConfig(orchestrationService.getConfig(id));
  }, [projectId]);

  const phases = ['scan', 'plan', 'apply', 'validate'] as const;
  const filteredSteps = activePhase === 'all' ? steps : steps.filter(s => s.phase === activePhase);

  const phaseStats = phases.map(p => {
    const phaseSteps = steps.filter(s => s.phase === p);
    const completed = phaseSteps.filter(s => s.status === 'completed').length;
    const totalDuration = phaseSteps.reduce((acc, s) => acc + (s.duration || 0), 0);
    return { phase: p, total: phaseSteps.length, completed, duration: totalDuration };
  });

  const totalCompleted = steps.filter(s => s.status === 'completed').length;
  const totalDuration = steps.reduce((acc, s) => acc + (s.duration || 0), 0);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-gradient-to-bl from-cyan-500/4 via-transparent to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-green-500/4 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button onClick={() => navigate(projectId ? `/project-pipeline/${projectId}` : '/aaf-migration-expert')} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </button>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <h1 className="text-lg font-bold">Workflow Timeline</h1>
              <p className="text-white/40 text-xs">{project?.name || 'Migration'} · {config?.framework}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(`/audit-log/${projectId}`)} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-all">
              <FileText className="w-4 h-4" /> Audit Log
            </button>
            <button onClick={() => navigate(`/diff-viewer/${projectId}`)} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-all">
              <GitCompare className="w-4 h-4" /> Diff Viewer
            </button>
            <button onClick={() => navigate(`/artifacts/${projectId}`)} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-cyan-500/20">
              <Download className="w-4 h-4" /> Artifacts
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-8 space-y-6">
        {/* Config summary */}
        {config && (
          <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-2xl p-5">
            <div className="grid grid-cols-5 gap-4 text-sm">
              <div><p className="text-white/40 text-xs mb-1">Framework</p><p className="font-medium">{config.framework}</p></div>
              <div><p className="text-white/40 text-xs mb-1">Repository</p><p className="font-medium text-cyan-400 truncate">{config.repository}</p></div>
              <div><p className="text-white/40 text-xs mb-1">Branch</p><p className="font-medium">{config.branch}</p></div>
              <div><p className="text-white/40 text-xs mb-1">Scope</p><p className="font-medium capitalize">{config.scope}</p></div>
              <div><p className="text-white/40 text-xs mb-1">Mode</p><p className="font-medium capitalize">{config.executionMode.replace('-', ' ')}</p></div>
            </div>
          </div>
        )}

        {/* Phase summary cards */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-xl p-4">
            <p className="text-xs text-white/40 mb-1">Total Steps</p>
            <p className="text-2xl font-bold">{totalCompleted}<span className="text-white/30 text-lg">/{steps.length}</span></p>
            <p className="text-xs text-white/40 mt-1">Completed</p>
          </div>
          {phaseStats.map(ps => {
            const m = PHASE_META[ps.phase];
            return (
              <button key={ps.phase} onClick={() => setActivePhase(activePhase === ps.phase ? 'all' : ps.phase)}
                className={`p-4 rounded-xl border text-left transition-all ${activePhase === ps.phase ? `${m.bg} ${m.border}` : 'bg-gradient-to-br from-white/[0.04] to-white/[0.02] border-white/10 hover:border-white/20'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg">{m.icon}</span>
                  <span className={`text-xs font-semibold ${m.text}`}>{m.label}</span>
                </div>
                <p className="text-xl font-bold">{ps.completed}<span className="text-white/30 text-base">/{ps.total}</span></p>
                <p className="text-xs text-white/40 mt-1">{formatDuration(ps.duration)}</p>
              </button>
            );
          })}
        </div>

        {/* Timeline */}
        <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="font-semibold">Execution Timeline</h2>
            <div className="flex items-center gap-2 text-xs text-white/40">
              <Clock className="w-3 h-3" />
              Total: {formatDuration(totalDuration)}
            </div>
          </div>

          {/* Phase labels row */}
          <div className="px-6 pt-5 pb-2">
            <div className="flex gap-2 flex-wrap">
              {(['all', ...phases] as const).map(p => (
                <button key={p} onClick={() => setActivePhase(p)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    activePhase === p
                      ? p === 'all' ? 'bg-white/20 text-white' : `${PHASE_META[p].bg} ${PHASE_META[p].text} ${PHASE_META[p].border} border`
                      : 'bg-white/5 text-white/40 hover:bg-white/10'
                  }`}>
                  {p === 'all' ? 'All Phases' : PHASE_META[p].label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative px-6 pb-6">
            {/* Vertical line */}
            <div className="absolute left-[2.75rem] top-6 bottom-6 w-px bg-white/10" />

            <div className="space-y-2 mt-4">
              {filteredSteps.map((step, idx) => {
                const m = PHASE_META[step.phase];
                const isExpanded = expandedStep === step.id;
                return (
                  <div key={step.id}>
                    {/* Phase separator */}
                    {idx === 0 || filteredSteps[idx - 1].phase !== step.phase ? (
                      <div className={`flex items-center gap-2 mb-3 mt-4 ${idx === 0 ? 'mt-2' : ''}`}>
                        <span className={`text-xs font-bold uppercase tracking-widest ${m.text}`}>{m.icon} {m.label} Phase</span>
                        <div className={`flex-1 h-px ${m.bg}`} />
                      </div>
                    ) : null}

                    <div className={`relative flex gap-4 p-4 rounded-xl border cursor-pointer transition-all ${isExpanded ? `${m.bg} ${m.border}` : 'border-white/5 hover:border-white/10 hover:bg-white/[0.02]'}`}
                      onClick={() => setExpandedStep(isExpanded ? null : step.id)}>
                      {/* Dot on the line */}
                      <div className={`absolute left-0 w-5 h-5 rounded-full border-2 flex items-center justify-center -translate-x-[calc(2.75rem-0.625rem)] top-1/2 -translate-y-1/2 ${step.status === 'completed' ? 'border-green-500 bg-green-500/20' : step.status === 'failed' ? 'border-red-500 bg-red-500/20' : step.status === 'running' ? 'border-cyan-500 bg-cyan-500/20 animate-pulse' : 'border-white/20 bg-white/5'}`}>
                        <div className={`w-2 h-2 rounded-full ${step.status === 'completed' ? 'bg-green-400' : step.status === 'failed' ? 'bg-red-400' : step.status === 'running' ? 'bg-cyan-400' : 'bg-white/20'}`} />
                      </div>

                      <div className="ml-4 flex items-center gap-4 flex-1">
                        <StatusIcon status={step.status} />
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-sm">{step.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${m.bg} ${m.text}`}>{m.label}</span>
                          </div>
                          {step.completedAt && (
                            <p className="text-xs text-white/30 mt-0.5">{new Date(step.completedAt).toLocaleTimeString()}</p>
                          )}
                        </div>
                        <div className="text-right">
                          {step.duration && <p className="text-sm text-white/60">{formatDuration(step.duration)}</p>}
                          <p className="text-xs text-white/30">{step.artifacts.length} artifact{step.artifacts.length !== 1 ? 's' : ''}</p>
                        </div>
                        <ChevronRight className={`w-4 h-4 text-white/30 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </div>
                    </div>

                    {/* Expanded log */}
                    {isExpanded && (
                      <div className={`mx-4 rounded-b-xl border-x border-b ${m.border} p-4 bg-black/40 space-y-3`}>
                        {step.details && (
                          <div className="grid grid-cols-3 gap-3">
                            {Object.entries(step.details).map(([k, v]) => (
                              <div key={k} className="bg-white/5 rounded-lg p-3">
                                <p className="text-xs text-white/40 capitalize">{k.replace(/([A-Z])/g, ' $1')}</p>
                                <p className="text-sm font-semibold mt-0.5">{String(v)}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="bg-black/60 rounded-lg p-3 font-mono text-xs space-y-1">
                          {step.logs.map((log, i) => (
                            <div key={i} className="text-green-400/80">&gt; {log}</div>
                          ))}
                        </div>
                        {step.artifacts.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {step.artifacts.map(a => (
                              <button key={a} onClick={e => { e.stopPropagation(); navigate(`/artifacts/${projectId}`); }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs transition-all">
                                <Download className="w-3 h-3" /> {a}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick nav buttons */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Audit Log', sub: 'Full execution log', icon: <FileText className="w-5 h-5" />, path: `/audit-log/${projectId}`, color: 'from-purple-500/20 to-purple-500/5 border-purple-500/30' },
            { label: 'Diff Viewer', sub: 'Code changes preview', icon: <GitCompare className="w-5 h-5" />, path: `/diff-viewer/${projectId}`, color: 'from-orange-500/20 to-orange-500/5 border-orange-500/30' },
            { label: 'Artifacts', sub: 'Download reports & logs', icon: <Download className="w-5 h-5" />, path: `/artifacts/${projectId}`, color: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30' },
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              className={`bg-gradient-to-br ${item.color} border rounded-xl p-5 text-left hover:scale-[1.02] transition-all`}>
              <div className="text-white/60 mb-3">{item.icon}</div>
              <p className="font-semibold">{item.label}</p>
              <p className="text-xs text-white/40 mt-1">{item.sub}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
