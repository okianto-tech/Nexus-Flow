
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Task, TaskStatus } from '../types';
import { Calendar as CalendarIcon, ZoomIn, ZoomOut, ChevronRight } from 'lucide-react';

interface GanttViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

export const GanttView: React.FC<GanttViewProps> = ({ tasks, onTaskClick }) => {
  const [cellWidth, setCellWidth] = useState(60);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Process tasks to ensure valid dates
  const processedTasks = useMemo(() => {
    return tasks
      .filter(t => t.startDate || t.dueDate)
      .map(t => {
        const start = t.startDate ? new Date(t.startDate) : new Date(t.dueDate!);
        const end = t.dueDate ? new Date(t.dueDate) : new Date(t.startDate!);
        // Handle logic where end might be before start (swap) or same
        let safeStart = start;
        let safeEnd = end;
        if (end < start) {
           safeStart = end;
           safeEnd = start;
        }
        // Normalize time to start of day for grid alignment
        safeStart = new Date(safeStart.getFullYear(), safeStart.getMonth(), safeStart.getDate());
        safeEnd = new Date(safeEnd.getFullYear(), safeEnd.getMonth(), safeEnd.getDate());
        
        return { ...t, _start: safeStart, _end: safeEnd };
      })
      .sort((a, b) => a._start.getTime() - b._start.getTime());
  }, [tasks]);

  // 2. Calculate dynamic timeline range
  const { minDate, totalDays, calendarDays } = useMemo(() => {
    if (processedTasks.length === 0) {
      const now = new Date();
      now.setHours(0,0,0,0);
      const start = new Date(now);
      start.setDate(start.getDate() - 7);
      const days = [];
      for(let i=0; i<28; i++) {
        const d = new Date(start);
        d.setDate(d.getDate() + i);
        days.push(d);
      }
      return { minDate: start, totalDays: 28, calendarDays: days };
    }

    let min = new Date(processedTasks[0]._start);
    let max = new Date(processedTasks[0]._end);

    processedTasks.forEach(t => {
      if (t._start < min) min = new Date(t._start);
      if (t._end > max) max = new Date(t._end);
    });

    // Add padding (7 days before, 14 days after)
    min.setDate(min.getDate() - 7);
    max.setDate(max.getDate() + 14);

    const diffTime = Math.abs(max.getTime() - min.getTime());
    const daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const days = [];
    for (let i = 0; i < daysCount; i++) {
      const d = new Date(min);
      d.setDate(d.getDate() + i);
      days.push(d);
    }

    return { minDate: min, totalDays: daysCount, calendarDays: days };
  }, [processedTasks]);

  // Scroll to "Today" on initial load
  useEffect(() => {
    if (containerRef.current) {
        const today = new Date();
        today.setHours(0,0,0,0);
        const diff = Math.ceil((today.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diff > 2) {
            containerRef.current.scrollLeft = (diff - 2) * cellWidth; 
        }
    }
  }, [minDate, cellWidth]);

  // 3. Helper for positioning bars
  const getTaskStyle = (task: any) => {
    const dayMs = 1000 * 60 * 60 * 24;
    const startOffsetDays = Math.round((task._start.getTime() - minDate.getTime()) / dayMs);
    const durationDays = Math.round((task._end.getTime() - task._start.getTime()) / dayMs) + 1;
    
    return {
      left: `${startOffsetDays * cellWidth}px`,
      width: `${Math.max(durationDays, 1) * cellWidth}px`,
    };
  };

  const getStatusColor = (status: TaskStatus) => {
     switch(status) {
         case TaskStatus.DONE: return 'bg-emerald-500 border-emerald-400/50';
         case TaskStatus.IN_PROGRESS: return 'bg-indigo-500 border-indigo-400/50';
         case TaskStatus.REVIEW: return 'bg-amber-500 border-amber-400/50';
         default: return 'bg-slate-500 border-slate-400/50';
     }
  };

  const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
  const isToday = (d: Date) => {
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  return (
    <div className="h-full flex flex-col bg-surface border border-border rounded-xl overflow-hidden animate-in fade-in duration-300 shadow-xl">
       {/* Toolbar */}
       <div className="flex items-center justify-between p-4 border-b border-border bg-slate-50 dark:bg-slate-900/30">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-500/10 p-2 rounded-lg">
                <CalendarIcon size={20} className="text-indigo-400" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-txt-main">Timeline</h2>
                <p className="text-xs text-txt-sec">{processedTasks.length} scheduled tasks</p>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <button onClick={() => setCellWidth(Math.max(40, cellWidth - 10))} className="p-2 hover:bg-background rounded-lg text-txt-sec hover:text-txt-main" title="Zoom Out"><ZoomOut size={18} /></button>
             <span className="text-xs text-txt-sec font-mono w-12 text-center select-none">{cellWidth}px</span>
             <button onClick={() => setCellWidth(Math.min(120, cellWidth + 10))} className="p-2 hover:bg-background rounded-lg text-txt-sec hover:text-txt-main" title="Zoom In"><ZoomIn size={18} /></button>
          </div>
       </div>

       {/* Scrollable Container */}
       <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900/20 relative custom-scrollbar" ref={containerRef}>
          <div className="min-w-max">
             
             {/* Sticky Header Row */}
             <div className="flex sticky top-0 z-30 bg-surface border-b border-border shadow-sm">
                <div className="sticky left-0 z-40 w-64 p-3 bg-surface border-r border-border font-bold text-sm text-txt-sec flex items-center shadow-[2px_0_5px_rgba(0,0,0,0.1)]">
                   Task Name
                </div>
                <div className="flex">
                   {calendarDays.map((day, idx) => (
                      <div 
                        key={idx} 
                        style={{width: cellWidth}} 
                        className={`
                            border-r border-border p-2 text-center flex flex-col justify-center
                            ${isToday(day) ? 'bg-indigo-500/10' : isWeekend(day) ? 'bg-slate-100 dark:bg-slate-900/40' : ''}
                        `}
                      >
                         <span className={`text-[10px] uppercase font-bold ${isToday(day) ? 'text-indigo-500' : 'text-txt-sec'}`}>
                           {day.toLocaleDateString('en-US', { weekday: 'short' })}
                         </span>
                         <span className={`text-xs font-semibold ${isToday(day) ? 'text-txt-main' : 'text-slate-400'}`}>
                           {day.getDate()}
                         </span>
                      </div>
                   ))}
                </div>
             </div>

             {/* Task Rows */}
             {processedTasks.length === 0 ? (
                <div className="p-12 text-center text-txt-sec italic">No scheduled tasks with start or due dates.</div>
             ) : (
                <div className="relative">
                     {/* Background Grid Lines (Absolute, ensures full height) */}
                     <div className="absolute inset-0 flex pl-64 pointer-events-none z-0">
                        {calendarDays.map((day, idx) => (
                           <div 
                              key={idx} 
                              style={{width: cellWidth}} 
                              className={`
                                  border-r border-border h-full
                                  ${isWeekend(day) ? 'bg-slate-100 dark:bg-slate-800/20' : ''}
                                  ${isToday(day) ? 'bg-indigo-500/5 border-indigo-500/10' : ''}
                              `} 
                           />
                        ))}
                     </div>

                     {processedTasks.map(task => (
                        <div key={task.id} className="flex group relative z-10 border-b border-border hover:bg-slate-100 dark:hover:bg-slate-800/30 transition-colors h-12">
                           {/* Sticky Left Column */}
                           <div 
                             className="sticky left-0 z-20 w-64 px-4 bg-surface border-r border-border flex items-center justify-between group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors shadow-[2px_0_5px_rgba(0,0,0,0.05)] cursor-pointer"
                             onClick={() => onTaskClick(task)}
                           >
                              <span className="truncate text-sm font-medium text-txt-main transition-colors">{task.title}</span>
                              <ChevronRight size={14} className="text-txt-sec opacity-0 group-hover:opacity-100 transition-opacity" />
                           </div>
                           
                           {/* Bar Area */}
                           <div className="relative flex-1 h-full">
                               <div 
                                  className={`
                                    absolute top-2.5 h-7 rounded-md shadow-sm border cursor-pointer hover:brightness-110 transition-all
                                    flex items-center px-2
                                    ${getStatusColor(task.status)}
                                  `}
                                  style={getTaskStyle(task)}
                                  onClick={() => onTaskClick(task)}
                                  title={`${task.title} (${task._start.toLocaleDateString()} - ${task._end.toLocaleDateString()})`}
                               >
                                   <span className="text-[11px] text-white font-medium drop-shadow-md truncate w-full">
                                      {cellWidth > 40 ? task.title : ''}
                                   </span>
                               </div>
                           </div>
                        </div>
                     ))}
                </div>
             )}
          </div>
       </div>
    </div>
  )
}
