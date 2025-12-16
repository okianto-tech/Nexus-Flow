
import React, { useState, useEffect } from 'react';
import { Task, Priority, User, TaskStatus } from '../types';
import { Calendar, CheckCircle2, MoreHorizontal, Clock, Lock, CheckSquare, Square, Sparkles } from 'lucide-react';

interface TaskCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  task: Task;
  users: User[];
  allTasks?: Task[]; // Added to check status of dependencies
  onClick: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, users, allTasks = [], onClick, className, ...props }) => {
  const [justCompleted, setJustCompleted] = useState(false);

  useEffect(() => {
    // Check if task is done and if it was updated to DONE recently (within last 2 seconds)
    // This handles both drag-and-drop and modal updates as they add a history log
    if (task.status === TaskStatus.DONE && task.history && task.history.length > 0) {
      const lastLog = task.history[0];
      const isRecent = (Date.now() - lastLog.timestamp) < 2000;
      const isStatusChange = lastLog.field === 'Status' && lastLog.newValue === TaskStatus.DONE;
      
      if (isRecent && isStatusChange) {
        setJustCompleted(true);
        const timer = setTimeout(() => setJustCompleted(false), 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [task]);

  const priorityColor = {
    [Priority.HIGH]: 'text-red-400 bg-red-400/10 border-red-400/20',
    [Priority.MEDIUM]: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    [Priority.LOW]: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  };

  // Defensive access to arrays
  const subtasks = task.subtasks || [];
  const assignees = task.assignees || [];
  const dependencies = task.dependencies || [];

  const completedSubtasks = subtasks.filter(st => st.completed).length;
  const assignedUsers = users.filter(u => assignees.includes(u.id));

  // Check dependencies
  const blockedBy = dependencies.filter(depId => {
    const parentTask = allTasks.find(t => t.id === depId);
    return parentTask && parentTask.status !== TaskStatus.DONE;
  }) || [];
  
  const isBlocked = blockedBy.length > 0 && task.status !== TaskStatus.DONE;

  // Properly format "YYYY-MM-DD" or ISO strings to local date/time
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    
    // Check if it has time
    const hasTime = dateString.includes('T');
    const date = new Date(dateString);
    
    // If it's standard YYYY-MM-DD (length 10) treat as local date, otherwise standard date parsing
    // Actually, simple date string parsing varies.
    // Let's stick to standard formatter
    if (hasTime) {
         return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    }
    
    // Fallback for YYYY-MM-DD
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric'});
    }
    
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric'});
  };

  const formatCreationDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div 
      onClick={() => onClick(task)}
      className={`group bg-surface border p-4 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1 relative overflow-hidden flex flex-col ${className || ''} 
        ${isBlocked ? 'opacity-75' : ''} 
        ${justCompleted ? 'border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'border-border hover:border-primary/50'}
      `}
      {...props}
    >
      {/* Subtle Celebration Flash */}
      <div 
        className={`absolute inset-0 bg-gradient-to-tr from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 pointer-events-none transition-opacity duration-700 ${justCompleted ? 'opacity-100' : 'opacity-0'}`} 
      />
      {justCompleted && (
         <div className="absolute top-2 right-2 animate-bounce transition-opacity duration-1000">
            <Sparkles size={16} className="text-emerald-400" />
         </div>
      )}

      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-slate-700 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start mb-2 relative z-10">
        <div className="flex gap-2">
          <span className={`text-xs px-2 py-1 rounded-full border font-medium ${priorityColor[task.priority]}`}>
            {task.priority}
          </span>
          {isBlocked && (
            <span className="text-xs px-2 py-1 rounded-full border border-red-500/20 bg-red-500/10 text-red-400 flex items-center gap-1 font-medium" title={`Waiting for: ${blockedBy.length} task(s)`}>
              <Lock size={10} /> Blocked
            </span>
          )}
        </div>
        <button className="text-txt-sec hover:text-txt-main opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal size={16} />
        </button>
      </div>

      <h3 className="text-txt-main font-semibold mb-2 line-clamp-2 leading-snug relative z-10">
        {task.title}
      </h3>
      
      <p className="text-txt-sec text-sm mb-4 line-clamp-2 relative z-10">
        {task.description || "No description provided."}
      </p>

      {/* Footer Area */}
      <div className="mt-auto pt-3 border-t border-border relative z-10">
        <div className="flex items-center justify-between text-xs text-txt-sec">
          <div className="flex items-center gap-3 flex-wrap">
            {subtasks.length > 0 && (
              <div 
                className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded transition-colors ${
                  completedSubtasks === subtasks.length 
                    ? 'bg-emerald-500/10 text-emerald-400' 
                    : 'bg-background text-txt-sec'
                }`}
                title={`${completedSubtasks} of ${subtasks.length} subtasks completed`}
              >
                <CheckCircle2 size={13} />
                <span className="font-medium">{completedSubtasks}/{subtasks.length}</span>
              </div>
            )}
            {task.dueDate && (
              <div className="flex items-center gap-1 text-txt-sec" title={`Due: ${task.dueDate}`}>
                <Calendar size={13} />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}
             <div className="flex items-center gap-1 text-txt-sec" title={`Created: ${new Date(task.createdAt).toLocaleDateString()}`}>
                <Clock size={13} />
                <span>Created {formatCreationDate(task.createdAt)}</span>
             </div>
          </div>
          
          {assignedUsers.length > 0 && (
            <div className="flex -space-x-2 overflow-hidden ml-2">
              {assignedUsers.map(user => (
                <img 
                  key={user.id}
                  src={user.avatar} 
                  alt={user.name} 
                  title={user.name}
                  className="inline-block w-6 h-6 rounded-full ring-2 ring-surface object-cover bg-slate-700" 
                />
              ))}
              {assignees.length > assignedUsers.length && (
                <div className="w-6 h-6 rounded-full bg-slate-700 ring-2 ring-surface flex items-center justify-center text-[9px] text-white font-medium">
                  +{assignees.length - assignedUsers.length}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Subtasks Reveal on Hover */}
        {subtasks.length > 0 && (
          <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-[grid-template-rows] duration-300 ease-out">
            <div className="overflow-hidden">
              <div className="pt-3 mt-2 space-y-1.5 border-t border-border">
                <p className="text-[10px] uppercase font-bold text-txt-sec mb-1.5 tracking-wider">Subtasks</p>
                {subtasks.map(st => (
                  <div key={st.id} className="flex items-start gap-2 text-xs text-txt-sec">
                    {st.completed ? (
                      <CheckSquare size={12} className="mt-0.5 text-emerald-500 shrink-0" />
                    ) : (
                      <Square size={12} className="mt-0.5 text-slate-400 shrink-0" />
                    )}
                    <span className={`line-clamp-1 ${st.completed ? 'line-through text-slate-500' : ''}`}>{st.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
