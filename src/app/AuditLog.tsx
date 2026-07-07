import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Search, Filter, Download, AlertCircle, CheckCircle2, Info, AlertTriangle, ChevronDown } from 'lucide-react';
import { orchestrationService, AuditLogEntry } from '../utils/orchestrationService';
import { projectRepository } from '../utils/projectRepository';

const LEVEL_META = {
  info: { icon: <Info className="w-3.5 h-3.5" />, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  success: { icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
  warning: { icon: <AlertTriangle className="w-3.5 h-3.5" />, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
  error: { icon: <AlertCircle className="w-3.5 h-3.5" />, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
};

const PHASE_META: Record<string, string> = {
  scan: 'text-blue-400',
  plan: 'text-purple-400',
  apply: 'text-orange-400',
  validate: 'text-green-400',
};

export default function AuditLog() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  const [showPhaseDropdown, setShowPhaseDropdown] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(false);

  useEffect(() => {
    const id = projectId || '1';
    orchestrationService.seedDemoData(id);
    setLogs(orchestrationService.getLogs(id));
  }, [projectId]);

  useEffect(() => {
    if (autoScroll) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, autoScroll]);

  const filtered = logs.filter(l => {
    const matchSearch = !search || l.message.toLowerCase().includes(search.toLowerCase()) || l.step.toLowerCase().includes(search.toLowerCase());
    const matchLevel = levelFilter === 'all' || l.level === levelFilter;
    const matchPhase = phaseFilter === 'all' || l.phase === phaseFilter;
    return matchSearch && matchLevel && matchPhase;
  });

  const levels = ['all', 'info', 'success', 'warning', 'error'];
  const phases = ['all', 'scan', 'plan', 'apply', 'validate'];

  const handleDownload = () => {
    const content = filtered.map(l => `[${new Date(l.timestamp).toISOString()}] [${l.level.toUpperCase()}] [${l.phase}/${l.step}] ${l.message}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-log-${projectId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    info: logs.filter(l => l.level === 'info').length,
    success: logs.filter(l => l.level === 'success').length,
    warning: logs.filter(l => l.level === 'warning').length,
    error: logs.filter(l => l.level === 'error').length,
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-gradient-to-br from-purple-500/4 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/60 backdrop-blur-xl flex-shrink-0">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button onClick={() => navigate(`/workflow-timeline/${projectId}`)} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Timeline</span>
            </button>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <h1 className="text-lg font-bold">Audit Log</h1>
              <p className="text-white/40 text-xs">{project?.name || 'Migration'} · {filtered.length} entries</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-white/50 cursor-pointer">
              <div className={`w-8 h-4 rounded-full transition-colors ${autoScroll ? 'bg-cyan-500' : 'bg-white/10'}`} onClick={() => setAutoScroll(!autoScroll)}>
                <div className={`w-3 h-3 bg-white rounded-full m-0.5 transition-transform ${autoScroll ? 'translate-x-4' : ''}`} />
              </div>
              Live scroll
            </label>
            <button onClick={handleDownload} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-all">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-6 flex flex-col gap-4 flex-1">
        {/* Summary stats */}
        <div className="grid grid-cols-4 gap-3">
          {(['info', 'success', 'warning', 'error'] as const).map(l => {
            const m = LEVEL_META[l];
            return (
              <button key={l} onClick={() => setLevelFilter(levelFilter === l ? 'all' : l)}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${levelFilter === l ? `${m.bg} ${m.border}` : 'bg-white/[0.02] border-white/10 hover:border-white/20'}`}>
                <span className={m.color}>{m.icon}</span>
                <div className="text-left">
                  <p className={`text-lg font-bold ${m.color}`}>{counts[l]}</p>
                  <p className="text-xs text-white/40 capitalize">{l}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search messages, steps..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all" />
          </div>

          {/* Level filter */}
          <div className="relative">
            <button onClick={() => { setShowLevelDropdown(!showLevelDropdown); setShowPhaseDropdown(false); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm hover:border-white/20 transition-all">
              <Filter className="w-3.5 h-3.5 text-white/40" />
              Level: <span className="capitalize">{levelFilter}</span>
              <ChevronDown className="w-3.5 h-3.5 text-white/40" />
            </button>
            {showLevelDropdown && (
              <div className="absolute top-full mt-1 right-0 w-36 bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden z-20 shadow-xl">
                {levels.map(l => (
                  <button key={l} onClick={() => { setLevelFilter(l); setShowLevelDropdown(false); }}
                    className={`w-full px-4 py-2 text-sm text-left hover:bg-white/5 transition-colors capitalize ${l === levelFilter ? 'text-cyan-400' : 'text-white/70'}`}>
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Phase filter */}
          <div className="relative">
            <button onClick={() => { setShowPhaseDropdown(!showPhaseDropdown); setShowLevelDropdown(false); }}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm hover:border-white/20 transition-all">
              <Filter className="w-3.5 h-3.5 text-white/40" />
              Phase: <span className="capitalize">{phaseFilter}</span>
              <ChevronDown className="w-3.5 h-3.5 text-white/40" />
            </button>
            {showPhaseDropdown && (
              <div className="absolute top-full mt-1 right-0 w-36 bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden z-20 shadow-xl">
                {phases.map(p => (
                  <button key={p} onClick={() => { setPhaseFilter(p); setShowPhaseDropdown(false); }}
                    className={`w-full px-4 py-2 text-sm text-left hover:bg-white/5 transition-colors capitalize ${p === phaseFilter ? 'text-cyan-400' : 'text-white/70'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Log entries */}
        <div className="flex-1 bg-black/60 border border-white/10 rounded-2xl overflow-hidden">
          <div className="overflow-auto max-h-[65vh] font-mono text-xs">
            <table className="w-full">
              <thead className="sticky top-0 bg-black/80 backdrop-blur-sm border-b border-white/10">
                <tr>
                  <th className="px-4 py-3 text-left text-white/40 font-medium w-40">Timestamp</th>
                  <th className="px-4 py-3 text-left text-white/40 font-medium w-20">Level</th>
                  <th className="px-4 py-3 text-left text-white/40 font-medium w-20">Phase</th>
                  <th className="px-4 py-3 text-left text-white/40 font-medium w-40">Step</th>
                  <th className="px-4 py-3 text-left text-white/40 font-medium">Message</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log, i) => {
                  const m = LEVEL_META[log.level];
                  return (
                    <tr key={log.id} className={`border-b border-white/5 hover:bg-white/[0.02] transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                      <td className="px-4 py-2 text-white/30">{new Date(log.timestamp).toLocaleTimeString()}</td>
                      <td className="px-4 py-2">
                        <span className={`flex items-center gap-1 ${m.color}`}>
                          {m.icon}
                          <span className="uppercase font-bold text-[10px]">{log.level}</span>
                        </span>
                      </td>
                      <td className={`px-4 py-2 capitalize font-medium ${PHASE_META[log.phase] || 'text-white/60'}`}>{log.phase}</td>
                      <td className="px-4 py-2 text-white/50 truncate max-w-[160px]">{log.step}</td>
                      <td className="px-4 py-2 text-white/80">{log.message}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div ref={bottomRef} />
            {filtered.length === 0 && (
              <div className="flex items-center justify-center py-16 text-white/30">
                No log entries match the current filters
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
