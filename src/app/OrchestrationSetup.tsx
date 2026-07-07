import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { ArrowLeft, GitBranch, FolderOpen, Settings2, Play, ChevronDown, Check } from 'lucide-react';
import { projectRepository } from '../utils/projectRepository';
import { orchestrationService } from '../utils/orchestrationService';

const FRAMEWORKS = [
  { value: 'springboot3', label: 'Spring Boot 2.x → 3.x', icon: '🍃' },
  { value: 'jdk17', label: 'JDK 8 → JDK 17', icon: '☕' },
  { value: 'dotnet8', label: '.NET Framework 4.x → .NET 8', icon: '🔷' },
  { value: 'struts-spring', label: 'Struts → Spring MVC', icon: '⚙️' },
  { value: 'soap-rest', label: 'SOAP → REST', icon: '🔌' },
  { value: 'monolith-micro', label: 'Monolith → Microservices', icon: '🧩' },
  { value: 'on-prem-cloud', label: 'On-Prem → Cloud (MAKS)', icon: '☁️' },
  { value: 'custom', label: 'Custom Migration', icon: '🛠️' },
];

const SCOPE_OPTIONS = [
  { value: 'full', label: 'Full Migration', desc: 'Migrate entire codebase end-to-end' },
  { value: 'partial', label: 'Partial Migration', desc: 'Migrate selected modules only' },
  { value: 'incremental', label: 'Incremental', desc: 'Migrate in small iterative batches' },
];

const EXEC_OPTIONS = [
  { value: 'auto', label: 'Fully Automated', desc: 'All steps run without human approval', icon: '⚡' },
  { value: 'semi-auto', label: 'Semi-Automated', desc: 'Approval gates before destructive steps', icon: '🔑' },
  { value: 'manual', label: 'Manual', desc: 'Agent suggests, human executes each step', icon: '👤' },
];

export default function OrchestrationSetup() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const project = projectId ? projectRepository.getProjectById(parseInt(projectId)) : null;

  const [framework, setFramework] = useState('springboot3');
  const [repository, setRepository] = useState(project ? `github.com/enterprise/${project.name.toLowerCase().replace(/\s+/g, '-')}` : '');
  const [branch, setBranch] = useState('main');
  const [branches] = useState(['main', 'develop', 'release/v2', 'feature/migration']);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [scope, setScope] = useState<'full' | 'partial' | 'incremental'>('full');
  const [executionMode, setExecutionMode] = useState<'auto' | 'semi-auto' | 'manual'>('semi-auto');
  const [includeTests, setIncludeTests] = useState(true);
  const [includeDocs, setIncludeDocs] = useState(true);
  const [dryRun, setDryRun] = useState(false);
  const [parallelSteps, setParallelSteps] = useState(true);
  const [launching, setLaunching] = useState(false);

  const selectedFw = FRAMEWORKS.find(f => f.value === framework)!;

  const handleLaunch = async () => {
    if (!repository.trim()) return;
    setLaunching(true);
    await new Promise(r => setTimeout(r, 1200));

    const id = projectId || '1';
    orchestrationService.reset(id);
    orchestrationService.setConfig(id, {
      projectId: id,
      framework: selectedFw.label,
      repository,
      branch,
      scope,
      executionMode,
      options: { includeTests, includeDocs, dryRun, parallelSteps },
      createdAt: new Date().toISOString(),
      status: 'scanning',
    });
    orchestrationService.seedDemoData(id);

    setLaunching(false);
    navigate(`/workflow-timeline/${id}`);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-red-500/5 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button onClick={() => navigate(projectId ? `/project-pipeline/${projectId}` : '/aaf-migration-expert')} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </button>
            <div className="w-px h-6 bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <Settings2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Orchestration Setup</h1>
                <p className="text-white/40 text-xs">{project ? project.name : 'New Migration'}</p>
              </div>
            </div>
          </div>
          <button onClick={() => navigate('/')} className="px-5 py-2 bg-gradient-to-r from-red-600 to-red-500 rounded-lg text-sm font-bold shadow-lg shadow-red-500/30">
            DSE 2.0
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-8 py-10 space-y-8">
        {/* Phase indicator */}
        <div className="flex items-center gap-3 text-sm text-white/40">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">Setup</span>
          <span className="w-8 h-px bg-white/10" />
          <span>Scan</span>
          <span className="w-8 h-px bg-white/10" />
          <span>Plan</span>
          <span className="w-8 h-px bg-white/10" />
          <span>Apply</span>
          <span className="w-8 h-px bg-white/10" />
          <span>Validate</span>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Framework */}
          <div className="col-span-2 bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <span className="text-xl">🧬</span> Migration Framework
            </h2>
            <div className="grid grid-cols-4 gap-3">
              {FRAMEWORKS.map(fw => (
                <button key={fw.value} onClick={() => setFramework(fw.value)}
                  className={`p-3 rounded-xl border text-left transition-all ${framework === fw.value ? 'border-cyan-500/60 bg-cyan-500/10' : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}>
                  <div className="text-2xl mb-1">{fw.icon}</div>
                  <div className="text-xs font-medium leading-tight">{fw.label}</div>
                  {framework === fw.value && <Check className="w-3 h-3 text-cyan-400 mt-1" />}
                </button>
              ))}
            </div>
          </div>

          {/* Repository */}
          <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-white/60" /> Repository
            </h2>
            <label className="block text-xs text-white/50 mb-2">Repository URL</label>
            <input
              type="text"
              value={repository}
              onChange={e => setRepository(e.target.value)}
              placeholder="github.com/org/repo"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-cyan-500/50 transition-all"
            />
          </div>

          {/* Branch */}
          <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-white/60" /> Branch
            </h2>
            <label className="block text-xs text-white/50 mb-2">Target Branch</label>
            <div className="relative">
              <button onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white flex items-center justify-between hover:border-white/20 transition-all">
                <span>{branch}</span>
                <ChevronDown className="w-4 h-4 text-white/40" />
              </button>
              {showBranchDropdown && (
                <div className="absolute top-full mt-1 w-full bg-[#0d0d0d] border border-white/10 rounded-xl overflow-hidden z-20 shadow-xl">
                  {branches.map(b => (
                    <button key={b} onClick={() => { setBranch(b); setShowBranchDropdown(false); }}
                      className={`w-full px-4 py-2.5 text-sm text-left hover:bg-white/5 transition-colors ${b === branch ? 'text-cyan-400' : 'text-white/70'}`}>
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Scope */}
          <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4">Migration Scope</h2>
            <div className="space-y-2">
              {SCOPE_OPTIONS.map(s => (
                <label key={s.value} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${scope === s.value ? 'border-cyan-500/50 bg-cyan-500/10' : 'border-white/10 hover:border-white/20'}`}>
                  <input type="radio" name="scope" value={s.value} checked={scope === s.value} onChange={() => setScope(s.value as any)} className="accent-cyan-500" />
                  <div>
                    <div className="text-sm font-medium">{s.label}</div>
                    <div className="text-xs text-white/40">{s.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Execution Mode */}
          <div className="bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4">Execution Mode</h2>
            <div className="space-y-2">
              {EXEC_OPTIONS.map(e => (
                <label key={e.value} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${executionMode === e.value ? 'border-cyan-500/50 bg-cyan-500/10' : 'border-white/10 hover:border-white/20'}`}>
                  <input type="radio" name="exec" value={e.value} checked={executionMode === e.value} onChange={() => setExecutionMode(e.value as any)} className="accent-cyan-500" />
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-lg">{e.icon}</span>
                    <div>
                      <div className="text-sm font-medium">{e.label}</div>
                      <div className="text-xs text-white/40">{e.desc}</div>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="col-span-2 bg-gradient-to-br from-white/[0.04] to-white/[0.02] border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-semibold mb-4">Execution Options</h2>
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'Include Test Generation', checked: includeTests, set: setIncludeTests },
                { label: 'Generate Documentation', checked: includeDocs, set: setIncludeDocs },
                { label: 'Dry Run (No writes)', checked: dryRun, set: setDryRun },
                { label: 'Parallel Step Execution', checked: parallelSteps, set: setParallelSteps },
              ].map(opt => (
                <label key={opt.label} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${opt.checked ? 'border-cyan-500/40 bg-cyan-500/5' : 'border-white/10 hover:border-white/20'}`}>
                  <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${opt.checked ? 'border-cyan-500 bg-cyan-500' : 'border-white/30'}`}
                    onClick={() => opt.set(!opt.checked)}>
                    {opt.checked && <Check className="w-3 h-3" />}
                  </div>
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Launch */}
        <div className="flex gap-4 pt-2">
          <button onClick={handleLaunch} disabled={!repository.trim() || launching}
            className="flex-1 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 rounded-xl font-bold text-lg shadow-xl shadow-cyan-500/30 transition-all flex items-center justify-center gap-3">
            {launching ? (
              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Launching...</>
            ) : (
              <><Play className="w-5 h-5" /> Launch Orchestration</>
            )}
          </button>
          <button onClick={() => navigate(-1)} className="px-10 py-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl font-semibold transition-all">
            Cancel
          </button>
        </div>
      </main>
    </div>
  );
}
