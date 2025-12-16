
import React, { useState, useMemo } from 'react';
import { Task, TaskStatus, Priority, TaskType, User } from '../types';
import { Calendar, CheckCircle2, Circle, Clock, AlertCircle, ChevronDown, ChevronRight, User as UserIcon, LayoutList, GripVertical } from 'lucide-react';

interface ListViewProps {
  tasks: Task[];
  users: User[];
  onTaskClick: (task: Task) => void;
  onUpdateTask: (task: Partial<Task>) => void;
}

type GroupBy = 'none' | 'status' | 'priority' | 'assignee' | 'type';

export const ListView: React.FC<ListViewProps> = ({ tasks, users, onTaskClick, onUpdateTask }) => {
  const [groupBy, setGroupBy] = useState<GroupBy>('status');

  // Filter out Milestones as per requirements
  const visibleTasks = useMemo(() => {
    return tasks
      .filter(t => t.type !== TaskType.MILESTONE)
      .sort((a, b) => {
        // Default sort by Due Date (or Start Date for events) ascending
        const dateA = a.type === TaskType.EVENT ? a.startDate : a.dueDate;
        const dateB = b.type === TaskType.EVENT ? b.startDate : b.dueDate;
        
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return new Date(dateA).getTime() - new Date(dateB).getTime();
      });
  }, [tasks]);

  // Grouping Logic
  const groupedTasks = useMemo(() => {
    if (groupBy === 'none') return { 'All Tasks': visibleTasks };

    return visibleTasks.reduce((acc, task) => {
      let key = '';
      switch (groupBy) {
        case 'status':
          key = task.status;
          break;
        case 'priority':
          key = task.priority;
          break;
        case 'type':
          key = task.type;
          break;
        case 'assignee':
          if (!task.assignees || task.assignees.length === 0) {
            key = 'Unassigned';
          } else {
            // For simplicity in list view, group by the first assignee or create duplicates if rigorous.
            // Here we group by first assignee for clean UI.
            const user = users.find(u => u.id === task.assignees[0]);
            key = user ? user.name : 'Unknown User';
          }
          break;
      }
      if (!acc[key]) acc[key] = [];
      acc[key].push(task);
      return acc;
    }, {} as Record<string, Task[]>);
  }, [visibleTasks, groupBy, users]);

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case Priority.HIGH: return 'text-red-500 bg-red-500/10 border-red-500/20';
      case Priority.MEDIUM: return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case Priority.LOW: return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      default: return 'text-slate-500 bg-slate-500/10';
    }
  };

  const getStatusIcon = (s: TaskStatus) => {
    switch (s) {
      case TaskStatus.DONE: return <CheckCircle2 size={16} className="text-emerald-500" />;
      case TaskStatus.IN_PROGRESS: return <Clock size={16} className="text-indigo-500" />;
      case TaskStatus.REVIEW: return <AlertCircle size={16} className="text-amber-500" />;
      default: return <Circle size={16} className="text-slate-400" />;
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-full bg-surface border border-border rounded-xl shadow-sm animate-in fade-in duration-300 overflow-hidden">
      
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-slate-50 dark:bg-slate-900/30">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2 rounded-lg">
             <LayoutList size={20} className="text-emerald-500" />
          </div>
          <div>
             <h2 className="text-lg font-bold text-txt-main">List View</h2>
             <p className="text-xs text-txt-sec">{visibleTasks.length} items</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
            <span className="text-sm text-txt-sec">Group by:</span>
            <div className="relative">
                <select 
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value as GroupBy)}
                    className="appearance-none bg-background border border-border rounded-lg pl-3 pr-8 py-1.5 text-sm text-txt-main focus:border-primary outline-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                    <option value="none">None</option>
                    <option value="status">Status</option>
                    <option value="priority">Priority</option>
                    <option value="type">Type</option>
                    <option value="assignee">Assignee</option>
                </select>
                <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-txt-sec pointer-events-none" />
            </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto custom-scrollbar bg-slate-50/50 dark:bg-slate-900/20">
         <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-surface shadow-sm text-xs font-semibold text-txt-sec uppercase tracking-wider">
               <tr>
                  <th className="p-4 w-[40%]">Title</th>
                  <th className="p-4 w-[10%]">Type</th>
                  <th className="p-4 w-[15%]">Status</th>
                  <th className="p-4 w-[10%]">Priority</th>
                  <th className="p-4 w-[10%]">Assignee</th>
                  <th className="p-4 w-[15%] text-right">Due / Start</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-border bg-surface">
               {Object.entries(groupedTasks).map(([group, tasks]) => (
                  <React.Fragment key={group}>
                      {groupBy !== 'none' && (
                          <tr className="bg-slate-100 dark:bg-slate-800/50">
                              <td colSpan={6} className="px-4 py-2 text-xs font-bold text-txt-sec flex items-center gap-2">
                                  <ChevronDown size={14} />
                                  {group}
                                  <span className="bg-background border border-border px-1.5 rounded text-[10px] font-normal">{tasks.length}</span>
                              </td>
                          </tr>
                      )}
                      {tasks.map(task => (
                          <tr 
                            key={task.id} 
                            onClick={() => onTaskClick(task)}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                          >
                             <td className="p-4">
                                <div className="flex items-center gap-3">
                                   <GripVertical size={16} className="text-slate-300 opacity-0 group-hover:opacity-100 cursor-grab" />
                                   <div className="font-medium text-sm text-txt-main truncate max-w-[300px]" title={task.title}>
                                     {task.title}
                                   </div>
                                </div>
                             </td>
                             <td className="p-4">
                                <span className="text-xs text-txt-sec bg-background border border-border px-2 py-1 rounded capitalize">
                                    {task.type}
                                </span>
                             </td>
                             <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                <div className="relative inline-block w-full max-w-[140px]">
                                    <select 
                                        value={task.status}
                                        onChange={(e) => onUpdateTask({ id: task.id, status: e.target.value as TaskStatus })}
                                        className="w-full appearance-none bg-transparent hover:bg-background border border-transparent hover:border-border rounded px-2 py-1 text-sm text-txt-main focus:outline-none cursor-pointer transition-colors pl-7"
                                    >
                                        {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                    <div className="absolute left-1.5 top-1/2 -translate-y-1/2 pointer-events-none">
                                        {getStatusIcon(task.status)}
                                    </div>
                                </div>
                             </td>
                             <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                <div className="relative inline-block">
                                    <select
                                        value={task.priority}
                                        onChange={(e) => onUpdateTask({ id: task.id, priority: e.target.value as Priority })}
                                        className={`appearance-none rounded px-2 py-1 text-xs font-medium border cursor-pointer focus:outline-none ${getPriorityColor(task.priority)}`}
                                    >
                                        {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                             </td>
                             <td className="p-4">
                                <div className="flex -space-x-2">
                                    {task.assignees && task.assignees.length > 0 ? (
                                        task.assignees.map(id => {
                                            const user = users.find(u => u.id === id);
                                            return user ? (
                                                <img 
                                                    key={id} 
                                                    src={user.avatar} 
                                                    alt={user.name} 
                                                    title={user.name}
                                                    className="w-6 h-6 rounded-full ring-2 ring-surface object-cover bg-slate-700" 
                                                />
                                            ) : null;
                                        })
                                    ) : (
                                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 border border-border flex items-center justify-center">
                                            <UserIcon size={12} className="text-slate-400" />
                                        </div>
                                    )}
                                </div>
                             </td>
                             <td className="p-4 text-right">
                                <div className="text-sm text-txt-sec font-mono">
                                   {formatDate(task.type === TaskType.EVENT ? task.startDate : task.dueDate)}
                                </div>
                             </td>
                          </tr>
                      ))}
                  </React.Fragment>
               ))}
            </tbody>
         </table>
         {visibleTasks.length === 0 && (
            <div className="p-12 text-center text-txt-sec">
               No tasks found in this program.
            </div>
         )}
      </div>
    </div>
  );
};
