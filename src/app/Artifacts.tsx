import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Download, FileText, FileJson, FileCode, Archive, Globe, Table2, Filter, Search } from 'lucide-react';
import { orchestrationService, ArtifactItem } from '../utils/orchestrationService';
import { projectRepository } from '../utils/projectRepository';

const TYPE_META: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  log: { icon: <FileText className="w-4 h-4" />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  json: { icon: <FileJson className="w-4 h-4" />, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  xml: { icon: <FileCode className="w-4 h-4" />, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  zip: { icon: <Archive className="w-4 h-4" />, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  html: { icon: <Globe className="w-4 h-4" />, color: 'text-green-400', bg: 'bg-green-500/10' },
  report: { icon: <Table2 className="w-4 h-4" />, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  diff: { icon: <FileCode className="w-4 h-4" />, color: 'text-red-400', bg: 'bg-red-500/10' },
};

const PHASE_META: Record<string, { label: string; color: string }> = {
  scan: { label: 'Scan', color: 'text-blue-400' },
  plan: { label: 'Plan', color: 'text-purple-400' },
  apply: { label: 'Apply', color: 'text-orange-400' },
  validate: { label: 'Validate', color: 'text-green-400' },
};

function ContentPreviewModal({ artifact, onClose }: { artifact: ArtifactItem; onClose: () => void }) {
  const m = TYPE_META[artifact.type] || TYPE_META.log;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-8" onClick={onClose}>
      <div className="bg-[#0a0a0a] border border-white/20 rounded-2xl max-w-3xl w-full max-h-[80vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className={m.color}>{m.icon}</span>
            <div>
              <p className="font-semibold text-sm">{artifact.name}</p>
              <p className="text-white/40 text-xs">{artifact.size} · {artifact.phase}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl">×</button>
        </div>
        <div className="flex-1 overflow-auto p-6">
          {artifact.content ? (
            <pre className="font-mono text-xs text-green-300/80 whitespace-pre-wrap">{artifact.content}</pre>
          ) : (
            <div className="flex items-center justify-center h-32 text-white/30 text-sm">
              Binary/large file — download to view
            </div>
          )}
        </div>
        <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-all">Close</button>
          <button onClick={() => {
            const content = artifact.content || `Content of ${artifact.name}`;
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = artifact.name; a.click(); URL.revokeObjectURL(url);
          }} className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg text-sm font-semibold transition-all flex items-center gap-2">
            <Download className="w-3.5 h-3.5" /> Download
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Artifacts() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>([]);
  const [phaseFilter, setPhaseFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState<ArtifactItem | null>(null);

  useEffect(() => {
    const id = projectId || '1';
    orchestrationService.seedDemoData(id);
    setArtifacts(orchestrationService.getArtifacts(id));
  }, [projectId]);

  const filtered = artifacts.filter(a => {
    const matchPhase = phaseFilter === 'all' || a.phase === phaseFilter;
    const matchType = typeFilter === 'all' || a.type === typeFilter;
    const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase());
    return matchPhase && matchType && matchSearch;
  });

  const phases = ['all', 'scan', 'plan', 'apply', 'validate'];
  const types = ['all', ...Array.from(new Set(artifacts.map(a => a.type)))];
  const totalSize = artifacts.length;

  const handleDownloadAll = () => {
    filtered.forEach(a => {
      const content = a.content || `Artifact: ${a.name}\nPhase: ${a.phase}\nCreated: ${a.createdAt}`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = a.name; link.click(); URL.revokeObjectURL(url);
    });
  };

  const handleDownloadSingle = (a: ArtifactItem) => {
    const content = a.content || `Artifact: ${a.name}\nPhase: ${a.phase}\nCreated: ${a.createdAt}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = a.name; link.click(); URL.revokeObjectURL(url);
  };

  // Group by phase
  const groupedByPhase: Record<string, ArtifactItem[]> = {};
  filtered.forEach(a => {
    if (!groupedByPhase[a.phase]) groupedByPhase[a.phase] = [];
    groupedByPhase[a.phase].push(a);
  });

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/4 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      {preview && <ContentPreviewModal artifact={preview} onClose={() => setPreview(null)} />}

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button onClick={() => navigate(`/workflow-timeline/${projectId}`)} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Timeline</span>
            </button>
            <div className="w-px h-6 bg-white/10" />
            <div>
              <h1 className="text-lg font-bold">Artifacts</h1>
              <p className="text-white/40 text-xs">{project?.name || 'Migration'} · {totalSize} files</p>
            </div>
          </div>
          <button onClick={handleDownloadAll} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-xl text-sm font-semibold shadow-lg shadow-cyan-500/20 transition-all">
            <Download className="w-4 h-4" /> Download All ({filtered.length})
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {(['scan', 'plan', 'apply', 'validate'] as const).map(p => {
            const phaseArtifacts = artifacts.filter(a => a.phase === p);
            const pm = PHASE_META[p];
            return (
              <div key={p} className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-xl p-4">
                <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${pm.color}`}>{pm.label}</p>
                <p className="text-2xl font-bold">{phaseArtifacts.length}</p>
                <p className="text-xs text-white/40 mt-1">artifacts</p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search artifacts..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {phases.map(p => (
              <button key={p} onClick={() => setPhaseFilter(p)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all capitalize ${phaseFilter === p ? (p === 'all' ? 'bg-white/20 text-white' : `bg-white/10 ${PHASE_META[p]?.color || 'text-white'}`) : 'bg-white/5 text-white/40 hover:bg-white/10'}`}>
                {p}
              </button>
            ))}
            <div className="w-px h-6 bg-white/10 self-center" />
            {types.map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all uppercase ${typeFilter === t ? 'bg-white/20 text-white' : 'bg-white/5 text-white/40 hover:bg-white/10'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Artifact groups */}
        {Object.keys(groupedByPhase).map(phase => (
          <div key={phase}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-sm font-bold uppercase tracking-widest ${PHASE_META[phase]?.color || 'text-white/60'}`}>
                {PHASE_META[phase]?.label || phase} Phase
              </span>
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-xs text-white/30">{groupedByPhase[phase].length} files</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {groupedByPhase[phase].map(artifact => {
                const m = TYPE_META[artifact.type] || TYPE_META.log;
                return (
                  <div key={artifact.id} className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 hover:border-white/20 rounded-xl p-4 transition-all group">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-9 h-9 rounded-lg ${m.bg} flex items-center justify-center ${m.color}`}>
                        {m.icon}
                      </div>
                      <span className="text-xs text-white/30 font-mono uppercase">{artifact.type}</span>
                    </div>
                    <p className="font-mono text-sm font-medium mb-1 truncate">{artifact.name}</p>
                    <div className="flex items-center gap-3 text-xs text-white/40 mb-4">
                      <span>{artifact.size}</span>
                      <span>·</span>
                      <span>{new Date(artifact.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex gap-2">
                      {artifact.content && (
                        <button onClick={() => setPreview(artifact)}
                          className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-medium transition-all">
                          Preview
                        </button>
                      )}
                      <button onClick={() => handleDownloadSingle(artifact)}
                        className="flex-1 py-1.5 bg-gradient-to-r from-cyan-600/80 to-blue-600/80 hover:from-cyan-500 hover:to-blue-500 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5">
                        <Download className="w-3 h-3" /> Download
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-20 text-white/30 text-sm">
            No artifacts match the current filters
          </div>
        )}
      </main>
    </div>
  );
}
