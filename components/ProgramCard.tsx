
import React from 'react';
import { Program, Task, TaskStatus, User } from '../types';
import { MoreVertical, Edit, Trash, BarChart3, Users, Archive, RefreshCcw } from 'lucide-react';

interface ProgramCardProps {
  program: Program;
  programTasks: Task[];
  allUsers: User[];
  onClick: (program: Program) => void;
  onEdit: (program: Program) => void;
  onDelete: (program: Program) => void;
  onArchive: (program: Program) => void;
  onRestore: (program: Program) => void;
  onManageTeam: (program: Program) => void;
}

export const ProgramCard: React.FC<ProgramCardProps> = ({ 
  program, 
  programTasks = [], 
  allUsers,
  onClick, 
  onEdit, 
  onDelete, 
  onArchive, 
  onRestore,
  onManageTeam 
}) => {
  const safeTasks = programTasks || [];
  const totalTasks = safeTasks.length;
  const completedTasks = safeTasks.filter(t => t.status === TaskStatus.DONE).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const membersCount = program.members ? program.members.length : 0;

  const manager = allUsers.find(u => u.id === program.managerId);

  // Format date range
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div 
      onClick={() => onClick(program)}
      className={`bg-surface border ${program.archived ? 'border-border opacity-75 grayscale-[0.5]' : 'border-border'} rounded-xl p-6 cursor-pointer transition-all hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 relative group overflow-hidden`}
    >
      {/* Color Accent */}
      <div 
        className="absolute top-0 left-0 w-full h-1.5" 
        style={{ backgroundColor: program.archived ? '#94a3b8' : program.color }}
      />

      {program.archived && (
        <div className="absolute top-3 right-12 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded border border-border text-[10px] text-txt-sec uppercase tracking-wider font-medium">
            Archived
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-2xl border ${program.archived ? 'bg-background border-border opacity-50' : 'bg-slate-100 dark:bg-slate-800 border-border'}`}>
          {program.icon}
        </div>
        <div className="relative group/actions" onClick={(e) => e.stopPropagation()}>
          <button className="text-txt-sec hover:text-txt-main p-1 rounded-md hover:bg-background transition-colors">
            <MoreVertical size={18} />
          </button>
          
          {/* Dropdown Menu */}
          <div className="absolute right-0 top-full mt-1 w-40 bg-surface border border-border rounded-lg shadow-xl opacity-0 group-hover/actions:opacity-100 pointer-events-none group-hover/actions:pointer-events-auto transition-opacity z-20 overflow-hidden">
            {!program.archived ? (
                <>
                    <button 
                      onClick={() => onManageTeam(program)}
                      className="w-full text-left px-4 py-2.5 text-xs text-txt-sec hover:text-txt-main hover:bg-background flex items-center gap-2"
                    >
                      <Users size={12} /> Manage Team
                    </button>
                    <button 
                      onClick={() => onEdit(program)}
                      className="w-full text-left px-4 py-2.5 text-xs text-txt-sec hover:text-txt-main hover:bg-background flex items-center gap-2"
                    >
                      <Edit size={12} /> Edit Program
                    </button>
                    <button 
                      onClick={() => onArchive(program)}
                      className="w-full text-left px-4 py-2.5 text-xs text-amber-500 hover:text-amber-600 hover:bg-background flex items-center gap-2"
                    >
                      <Archive size={12} /> Archive
                    </button>
                </>
            ) : (
                <button 
                  onClick={() => onRestore(program)}
                  className="w-full text-left px-4 py-2.5 text-xs text-emerald-500 hover:text-emerald-600 hover:bg-background flex items-center gap-2"
                >
                  <RefreshCcw size={12} /> Restore
                </button>
            )}
            <div className="border-t border-border"></div>
            <button 
              onClick={() => onDelete(program)}
              className="w-full text-left px-4 py-2.5 text-xs text-red-500 hover:text-red-600 hover:bg-background flex items-center gap-2"
            >
              <Trash size={12} /> Delete
            </button>
          </div>
        </div>
      </div>

      <h3 className={`text-lg font-semibold mb-2 line-clamp-1 ${program.archived ? 'text-txt-sec' : 'text-txt-main'}`}>{program.name}</h3>
      <p className="text-sm text-txt-sec mb-6 line-clamp-2 h-10">{program.description}</p>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-txt-sec font-medium">Progress</span>
          <span className={`font-bold ${program.archived ? 'text-txt-sec' : 'text-txt-main'}`}>{progress}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, backgroundColor: program.archived ? '#94a3b8' : program.color }}
          />
        </div>
      </div>

      {/* Stats Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-txt-sec">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5" title="Total Tasks">
            <BarChart3 size={14} />
            <span>{totalTasks}</span>
          </div>
          <div className="flex items-center gap-1.5" title="Members">
            <Users size={14} />
            <span>{membersCount}</span>
          </div>
        </div>

        {manager && (
           <div className="flex items-center gap-2 pl-4 border-l border-border">
              <span className="text-[10px] uppercase font-semibold text-txt-sec hidden sm:inline">Lead</span>
              <div className="flex items-center gap-2" title={`Manager: ${manager.name}`}>
                 <img src={manager.avatar} alt={manager.name} className="w-5 h-5 rounded-full object-cover bg-slate-200 dark:bg-slate-700 ring-1 ring-border" />
                 <span className="max-w-[80px] truncate font-medium text-txt-sec">{manager.name}</span>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};
