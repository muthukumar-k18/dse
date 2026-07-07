import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, Plus, Minus, FileCode, Trash2, FilePlus, FileEdit, Filter, Download } from 'lucide-react';
import { orchestrationService, DiffEntry } from '../utils/orchestrationService';
import { projectRepository } from '../utils/projectRepository';

const STATUS_META = {
  added: { icon: <FilePlus className="w-4 h-4" />, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30', label: 'Added' },
  modified: { icon: <FileEdit className="w-4 h-4" />, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', label: 'Modified' },
  deleted: { icon: <Trash2 className="w-4 h-4" />, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/30', label: 'Deleted' },
  renamed: { icon: <FileCode className="w-4 h-4" />, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', label: 'Renamed' },
};

function DiffCode({ oldContent, newContent, status }: { oldContent?: string; newContent?: string; status: DiffEntry['status'] }) {
  const [view, setView] = useState<'split' | 'unified'>('split');

  const renderUnified = () => {
    const lines: { type: 'add' | 'remove' | 'context'; text: string }[] = [];
    if (oldContent) {
      oldContent.split('\n').forEach(line => lines.push({ type: 'remove', text: line }));
    }
    if (newContent) {
      newContent.split('\n').forEach(line => lines.push({ type: 'add', text: line }));
    }
    return lines;
  };

  if (!oldContent && !newContent) {
    return (
      <div className="flex items-center justify-center py-8 text-white/30 text-sm">
        Content preview not available for this file
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2 px-4 pt-3 pb-2 border-b border-white/5">
        {(['split', 'unified'] as const).map(v => (
          <button key={v} onClick={() => setView(v)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all capitalize ${view === v ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/70'}`}>
            {v}
          </button>
        ))}
      </div>
      {view === 'unified' ? (
        <div className="overflow-auto max-h-64 font-mono text-xs">
          {renderUnified().map((line, i) => (
            <div key={i} className={`flex gap-3 px-4 py-0.5 ${line.type === 'add' ? 'bg-green-500/10' : line.type === 'remove' ? 'bg-red-500/10' : ''}`}>
              <span className={`w-4 flex-shrink-0 ${line.type === 'add' ? 'text-green-400' : line.type === 'remove' ? 'text-red-400' : 'text-white/20'}`}>
                {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
              </span>
              <span className={`whitespace-pre ${line.type === 'add' ? 'text-green-300' : line.type === 'remove' ? 'text-red-300' : 'text-white/60'}`}>{line.text}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 divide-x divide-white/5 overflow-auto max-h-64 font-mono text-xs">
          <div className="bg-red-500/5">
            <div className="px-4 py-1.5 text-[10px] text-white/30 border-b border-white/5">Before</div>
            {(oldContent || '').split('\n').map((line, i) => (
              <div key={i} className="flex gap-3 px-4 py-0.5 hover:bg-red-500/5">
                <span className="text-white/20 w-8 flex-shrink-0 text-right">{i + 1}</span>
                <span className="text-red-200/70 whitespace-pre">{line}</span>
              </div>
            ))}
          </div>
          <div className="bg-green-500/5">
            <div className="px-4 py-1.5 text-[10px] text-white/30 border-b border-white/5">After</div>
            {(newContent || '').split('\n').map((line, i) => (
              <div key={i} className="flex gap-3 px-4 py-0.5 hover:bg-green-500/5">
                <span className="text-white/20 w-8 flex-shrink-0 text-right">{i + 1}</span>
                <span className="text-green-200/70 whitespace-pre">{line}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DiffViewer() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;
  const [diffs, setDiffs] = useState<DiffEntry[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const id = projectId || '1';
    orchestrationService.seedDemoData(id);
    setDiffs(orchestrationService.getDiffs(id));
  }, [projectId]);

  const filtered = diffs.filter(d => {
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchSearch = !search || d.filePath.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const totalAdditions = diffs.reduce((a, d) => a + d.additions, 0);
  const totalDeletions = diffs.reduce((a, d) => a + d.deletions, 0);
  const counts = { added: diffs.filter(d => d.status === 'added').length, modified: diffs.filter(d => d.status === 'modified').length, deleted: diffs.filter(d => d.status === 'deleted').length, renamed: diffs.filter(d => d.status === 'renamed').length };

  const handleDownloadPatch = () => {
    const lines = diffs.map(d => `--- ${d.filePath}\n+++ ${d.filePath}\n@@ -1 +1 @@\n${d.oldContent ? d.oldContent.split('\n').map(l => `-${l}`).join('\n') : ''}\n${d.newContent ? d.newContent.split('\n').map(l => `+${l}`).join('\n') : ''}`).join('\n\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `migration-diff-${projectId}.patch`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-orange-500/4 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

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
              <h1 className="text-lg font-bold">Diff Viewer</h1>
              <p className="text-white/40 text-xs">{project?.name || 'Migration'} · {diffs.length} files changed</p>
            </div>
          </div>
          <button onClick={handleDownloadPatch} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm transition-all">
            <Download className="w-4 h-4" /> Download Patch
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-6 space-y-5">
        {/* Summary */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4 text-green-400" />
            <span className="text-green-400 font-semibold">{totalAdditions} additions</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Minus className="w-4 h-4 text-red-400" />
            <span className="text-red-400 font-semibold">{totalDeletions} deletions</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          {(['added', 'modified', 'deleted', 'renamed'] as const).map(s => {
            const m = STATUS_META[s];
            return counts[s] > 0 ? (
              <span key={s} className={`flex items-center gap-1.5 text-xs ${m.color}`}>
                {m.icon} {counts[s]} {m.label}
              </span>
            ) : null;
          })}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter by file path..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-white/30 transition-all" />
          </div>
          <div className="flex gap-2">
            {(['all', 'added', 'modified', 'deleted', 'renamed'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all capitalize ${statusFilter === s ? (s === 'all' ? 'bg-white/20 text-white' : `${STATUS_META[s as keyof typeof STATUS_META]?.bg} ${STATUS_META[s as keyof typeof STATUS_META]?.color}`) : 'bg-white/5 text-white/40 hover:bg-white/10'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* File list */}
        <div className="space-y-2">
          {filtered.map(diff => {
            const m = STATUS_META[diff.status];
            const isExpanded = expandedId === diff.id;
            return (
              <div key={diff.id} className={`border rounded-xl overflow-hidden transition-all ${isExpanded ? `${m.border}` : 'border-white/10 hover:border-white/20'}`}>
                <button className="w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : diff.id)}>
                  <span className={m.color}>{m.icon}</span>
                  <span className="flex-1 font-mono text-sm text-white/80">{diff.filePath}</span>
                  <div className="flex items-center gap-3 text-xs">
                    {diff.additions > 0 && <span className="text-green-400">+{diff.additions}</span>}
                    {diff.deletions > 0 && <span className="text-red-400">-{diff.deletions}</span>}
                    <span className={`px-2 py-0.5 rounded-full ${m.bg} ${m.color} capitalize`}>{m.label}</span>
                    <span className={`text-white/30 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▾</span>
                  </div>
                </button>
                {isExpanded && (
                  <div className={`border-t ${m.border} bg-black/40`}>
                    <DiffCode oldContent={diff.oldContent} newContent={diff.newContent} status={diff.status} />
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="flex items-center justify-center py-16 text-white/30 text-sm">
              No files match the current filters
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
