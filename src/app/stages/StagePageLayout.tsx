import React from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, CheckCircle2, Clock, AlertTriangle, ChevronRight } from 'lucide-react';

export interface Activity {
  id: string;
  name: string;
  status: 'completed' | 'in-progress' | 'pending' | 'blocked';
  assignee: string;
  dueDate?: string;
  description?: string;
}

export interface Deliverable {
  id: string;
  name: string;
  status: 'completed' | 'pending' | 'in-progress';
  type: 'document' | 'approval' | 'artifact' | 'report';
}

export interface StagePageProps {
  stageId: string;
  stageName: string;
  stageIcon: string;
  stageColor: string; // tailwind gradient e.g. 'from-cyan-500 to-teal-500'
  stageGlow: string;  // shadow color class e.g. 'shadow-cyan-500/30'
  borderColor: string; // e.g. 'border-cyan-500/30'
  textColor: string;   // e.g. 'text-cyan-400'
  bgColor: string;     // e.g. 'bg-cyan-500/10'
  projectId: string;
  projectName: string;
  stageIndex: number;  // 0-based
  totalStages: number;
  status: 'completed' | 'in-progress' | 'upcoming';
  completionPercent: number;
  summary: string;
  children: React.ReactNode;
}

export function StatusBadge({ status }: { status: Activity['status'] }) {
  const map = {
    completed: 'bg-green-500/20 text-green-400 border-green-500/30',
    'in-progress': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    pending: 'bg-white/10 text-white/50 border-white/10',
    blocked: 'bg-red-500/20 text-red-400 border-red-500/30',
  };
  const label = { completed: 'Completed', 'in-progress': 'In Progress', pending: 'Pending', blocked: 'Blocked' };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${map[status]}`}>
      {label[status]}
    </span>
  );
}

export function DeliverableBadge({ status, type, name }: { status: Deliverable['status']; type: Deliverable['type']; name: string }) {
  const icons = { document: '📄', approval: '✍️', artifact: '📦', report: '📊' };
  const statusClass = {
    completed: 'border-green-500/30 bg-green-500/10',
    'in-progress': 'border-orange-500/30 bg-orange-500/10',
    pending: 'border-white/10 bg-white/[0.02]',
  };
  return (
    <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border ${statusClass[status]} transition-all`}>
      <span>{icons[type]}</span>
      <span className="text-sm text-white/80">{name}</span>
      {status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5 text-green-400 ml-auto" />}
      {status === 'pending' && <Clock className="w-3.5 h-3.5 text-white/30 ml-auto" />}
      {status === 'in-progress' && <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse ml-auto" />}
    </div>
  );
}

export default function StagePageLayout({
  stageId, stageName, stageIcon, stageColor, stageGlow, borderColor, textColor, bgColor,
  projectId, projectName, stageIndex, totalStages, status, completionPercent, summary, children
}: StagePageProps) {
  const navigate = useNavigate();

  const statusMeta = {
    completed: { label: 'Completed', cls: 'bg-green-500/20 text-green-400 border-green-500/30' },
    'in-progress': { label: 'In Progress', cls: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
    upcoming: { label: 'Upcoming', cls: 'bg-white/10 text-white/50 border-white/10' },
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 right-0 w-[700px] h-[700px] bg-gradient-to-bl ${stageColor} opacity-[0.04] rounded-full blur-3xl`} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-orange-500/5 via-transparent to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-8 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <button onClick={() => navigate(`/project-pipeline/${projectId}`)}
                className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span className="text-sm">Pipeline</span>
              </button>
              <div className="w-px h-6 bg-white/10" />
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-white/40">{projectName}</span>
                <ChevronRight className="w-3.5 h-3.5 text-white/20" />
                <span className={`font-semibold ${textColor}`}>{stageName}</span>
              </div>
            </div>
            <button onClick={() => navigate('/')} className="px-5 py-2 bg-gradient-to-r from-red-600 to-orange-500 rounded-lg text-sm font-bold shadow-lg shadow-red-500/30">
              DSE 2.0
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-8 py-8 space-y-6">
        {/* Stage hero card */}
        <div className={`bg-gradient-to-br from-white/[0.04] to-white/[0.02] border ${borderColor} rounded-2xl p-7`}>
          <div className="flex items-start gap-6">
            <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${stageColor} flex items-center justify-center text-4xl shadow-xl ${stageGlow} flex-shrink-0`}>
              {stageIcon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <span className={`text-xs font-mono px-3 py-1 rounded-full ${bgColor} ${textColor} border ${borderColor}`}>
                  Stage {stageId}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-white/50 border border-white/10">
                  {stageIndex + 1} of {totalStages}
                </span>
                <span className={`text-xs px-3 py-1 rounded-full border ${statusMeta[status].cls}`}>
                  {statusMeta[status].label}
                </span>
              </div>
              <h1 className="text-3xl font-bold mb-2">{stageName}</h1>
              <p className="text-white/50 text-sm leading-relaxed max-w-2xl">{summary}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className={`text-5xl font-black ${textColor}`}>{completionPercent}%</p>
              <p className="text-xs text-white/40 mt-1">Complete</p>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-5">
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div className={`h-full bg-gradient-to-r ${stageColor} rounded-full transition-all duration-700`}
                style={{ width: `${completionPercent}%` }}>
                <div className="w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent" />
              </div>
            </div>
          </div>
        </div>

        {/* Page-specific content */}
        {children}

        {/* Back to pipeline footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/5">
          <button onClick={() => navigate(`/project-pipeline/${projectId}`)}
            className="flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Pipeline
          </button>
          {stageIndex < totalStages - 1 && (
            <button onClick={() => navigate(`/project-pipeline/${projectId}`)}
              className={`flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r ${stageColor} rounded-xl text-sm font-semibold shadow-lg ${stageGlow} hover:opacity-90 transition-all`}>
              Next Stage
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
