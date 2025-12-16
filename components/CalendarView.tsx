
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Task, TaskStatus, Priority, TaskType } from '../types';
import { ChevronLeft, ChevronRight, Plus, Clock, Flag } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  onDateClick: (date: Date) => void;
  onTaskClick: (task: Task) => void;
}

type ViewMode = 'month' | 'week' | 'day';

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, onDateClick, onTaskClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<ViewMode>('month');
  const timeGridRef = useRef<HTMLDivElement>(null);

  // Scroll to 8 AM when switching to week/day view
  useEffect(() => {
    if ((view === 'week' || view === 'day') && timeGridRef.current) {
        // 8 AM * 60px/hr = 480px
        timeGridRef.current.scrollTop = 480; 
    }
  }, [view]);

  const navigate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + direction);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + direction * 7);
    } else {
      newDate.setDate(newDate.getDate() + direction);
    }
    setCurrentDate(newDate);
  };

  const jumpToToday = () => setCurrentDate(new Date());

  const getPriorityColor = (priority: Priority) => {
      switch (priority) {
          case Priority.HIGH: return 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20';
          case Priority.MEDIUM: return 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20';
          case Priority.LOW: return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20';
          default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20 hover:bg-slate-500/20';
      }
  };

  // --- Date Helpers ---

  const daysInView = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    if (view === 'month') {
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();
        
        // Padding days from prev month
        const days = [];
        for (let i = firstDayOfMonth - 1; i >= 0; i--) {
            days.push({ date: new Date(year, month - 1, prevMonthDays - i), isCurrentMonth: false });
        }
        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            days.push({ date: new Date(year, month, i), isCurrentMonth: true });
        }
        // Padding days for next month to complete 42 cells (6 rows)
        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) {
            days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
        }
        return days;
    } 
    else if (view === 'week') {
        const dayOfWeek = currentDate.getDay(); // 0 (Sun) - 6 (Sat)
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - dayOfWeek);
        
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            days.push({ date: d, isCurrentMonth: d.getMonth() === month });
        }
        return days;
    } 
    else { // Day view
        return [{ date: new Date(currentDate), isCurrentMonth: true }];
    }
  }, [currentDate, view]);

  // --- Task Filtering ---

  const getTasksForDate = (date: Date) => {
    // Normalize date to start of day for comparison
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0).getTime();
    const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999).getTime();

    return tasks.filter(task => {
        // Parse dates safely based on type rules
        
        // TASK -> Check Due Date (All Day, Single Point)
        if (task.type === TaskType.TASK) {
            if (!task.dueDate) return false;
            const d = new Date(task.dueDate);
            // Check if task due date falls within this day
            const taskDueStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            return taskDueStart >= startOfDay && taskDueStart <= endOfDay;
        }

        // EVENT -> Check Date Range Intersection (Start Date -> End Date)
        if (task.type === TaskType.EVENT) {
            if (!task.startDate) return false;
            const eventStart = new Date(task.startDate).getTime();
            // Default to start time + 1h if no end date provided, though validation should prevent this
            const eventEnd = task.dueDate ? new Date(task.dueDate).getTime() : eventStart + (60 * 60 * 1000);
            
            // Check intersection: [start, end] overlaps with [startOfDay, endOfDay]
            // Overlap exists if (StartA <= EndB) and (EndA >= StartB)
            return eventStart <= endOfDay && eventEnd >= startOfDay;
        }

        // MILESTONE -> Check Due Date (Target Date, Single Point)
        if (task.type === TaskType.MILESTONE) {
            if (!task.dueDate) return false;
            const d = new Date(task.dueDate);
            const milestoneDate = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            return milestoneDate >= startOfDay && milestoneDate <= endOfDay;
        }

        return false;
    });
  };

  const getDayHeaderLabel = (date: Date) => {
      if (view === 'month') return date.getDate().toString();
      if (view === 'week') return (
          <div className="text-center">
              <div className="text-[10px] font-bold text-txt-sec uppercase tracking-widest">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
              <div className={`text-xl font-light mt-1 ${
                  date.toDateString() === new Date().toDateString() ? 'text-primary' : 'text-txt-sec'
              }`}>{date.getDate()}</div>
          </div>
      );
      if (view === 'day') return (
          <div className="text-left px-4">
               <div className="text-sm font-bold text-txt-sec uppercase tracking-widest">{date.toLocaleDateString('en-US', { weekday: 'long' })}</div>
               <div className={`text-3xl font-light mt-1 ${
                  date.toDateString() === new Date().toDateString() ? 'text-primary' : 'text-txt-main'
               }`}>{date.getDate()}</div>
          </div>
      );
  };

  const formatHeaderTitle = () => {
      if (view === 'month') return currentDate.toLocaleDateString('default', { month: 'long', year: 'numeric' });
      if (view === 'day') return currentDate.toLocaleDateString('default', { month: 'long', day: 'numeric', year: 'numeric' });
      
      // Week view range
      const start = daysInView[0].date;
      const end = daysInView[6].date;
      const startStr = start.toLocaleDateString('default', { month: 'short', day: 'numeric' });
      const endStr = end.toLocaleDateString('default', { month: 'short', day: 'numeric' });
      
      if (start.getFullYear() !== end.getFullYear()) {
          return `${startStr}, ${start.getFullYear()} - ${endStr}, ${end.getFullYear()}`;
      }
      return `${startStr} - ${endStr}, ${start.getFullYear()}`;
  };

  // --- Renderers ---

  const renderMonthGrid = () => (
    <>
        <div className="grid grid-cols-7 border-b border-border bg-slate-900/5 dark:bg-slate-900/80">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="py-3 text-center text-[10px] font-bold text-txt-sec uppercase tracking-widest">
                    {day}
                </div>
            ))}
        </div>
        <div className="flex-1 grid grid-cols-7 grid-rows-6 bg-slate-50 dark:bg-slate-900/20">
            {daysInView.map(({ date, isCurrentMonth }, idx) => {
                const dayTasks = getTasksForDate(date);
                const isToday = new Date().toDateString() === date.toDateString();

                return (
                    <div 
                        key={idx}
                        onClick={() => onDateClick(date)}
                        className={`
                            border-r border-b border-border p-2 min-h-[80px] relative group transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/30 cursor-pointer flex flex-col gap-1
                            ${!isCurrentMonth ? 'bg-slate-100 dark:bg-slate-900/30' : ''}
                        `}
                    >
                        <div className="flex justify-between items-start">
                            <span className={`
                                text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full transition-all
                                ${isToday ? 'bg-primary text-white shadow-lg shadow-indigo-500/40' : !isCurrentMonth ? 'text-slate-400 dark:text-slate-600' : 'text-txt-sec group-hover:text-txt-main'}
                            `}>
                                {date.getDate()}
                            </span>
                             <button 
                               className="opacity-0 group-hover:opacity-100 text-txt-sec hover:text-primary transition-all transform hover:scale-110"
                               title="Add task"
                             >
                                <Plus size={14} />
                            </button>
                        </div>
                        
                        <div className="flex-1 flex flex-col gap-1 overflow-y-auto overflow-x-hidden custom-scrollbar max-h-[90px]">
                            {dayTasks.map(task => (
                                <div 
                                    key={task.id}
                                    onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
                                    className={`
                                        text-[10px] px-1.5 py-1 rounded border truncate cursor-pointer transition-all hover:brightness-110 shadow-sm flex items-center gap-1
                                        ${task.type === TaskType.MILESTONE ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30' : getPriorityColor(task.priority)}
                                        ${task.status === TaskStatus.DONE ? 'opacity-50 line-through grayscale decoration-slate-500' : ''}
                                    `}
                                    title={`${task.title} (${task.status})`}
                                >
                                    {task.type === TaskType.MILESTONE && <Flag size={8} fill="currentColor" />}
                                    <span className="truncate">{task.title}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    </>
  );

  const renderTimeGrid = () => {
      // 24 hours
      const hours = Array.from({ length: 24 }, (_, i) => i);
      const pixelPerHr = 60; // Height of one hour row

      return (
        <div className="flex-1 flex flex-col overflow-hidden">
             {/* Header Row */}
             <div className="flex border-b border-border bg-slate-50 dark:bg-slate-900/80 shrink-0 pr-[8px]"> {/* pr for scrollbar comp */}
                <div className="w-16 shrink-0 border-r border-border bg-background"></div> {/* Time axis header */}
                {daysInView.map(({ date }, idx) => (
                    <div key={idx} className="flex-1 py-3 border-r border-border last:border-0">
                         {getDayHeaderLabel(date)}
                    </div>
                ))}
             </div>

             {/* Scrollable Time Grid */}
             <div ref={timeGridRef} className="flex-1 overflow-y-auto custom-scrollbar relative bg-slate-50 dark:bg-slate-900/20">
                 <div className="flex relative min-h-[1440px]">
                    {/* Time Axis */}
                    <div className="w-16 shrink-0 border-r border-border bg-background/90 sticky left-0 z-10 flex flex-col">
                        {hours.map(hour => (
                            <div key={hour} className="h-[60px] border-b border-border text-[10px] text-txt-sec text-right pr-2 pt-1 relative">
                                <span className="-top-2 relative">{hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}</span>
                            </div>
                        ))}
                    </div>

                    {/* Columns */}
                    {daysInView.map(({ date }, colIdx) => {
                        const dayTasks = getTasksForDate(date);
                        const isToday = new Date().toDateString() === date.toDateString();

                        return (
                            <div 
                                key={colIdx} 
                                className={`flex-1 relative border-r border-border last:border-0 hover:bg-slate-100 dark:hover:bg-slate-800/10 ${isToday ? 'bg-indigo-500/5' : ''}`}
                                onClick={(e) => {
                                    // Clicking a time slot implies creating an event at that time
                                    onDateClick(date); 
                                }}
                            >
                                {/* Grid Lines */}
                                {hours.map(h => (
                                    <div key={h} className="h-[60px] border-b border-border pointer-events-none" />
                                ))}
                                
                                {/* Current Time Indicator (only for today) */}
                                {isToday && (
                                    <div 
                                        className="absolute w-full border-t-2 border-red-500 z-20 pointer-events-none flex items-center"
                                        style={{ top: `${(new Date().getHours() * 60 + new Date().getMinutes()) * (pixelPerHr / 60)}px` }}
                                    >
                                        <div className="w-2 h-2 bg-red-500 rounded-full -ml-1"></div>
                                    </div>
                                )}

                                {/* Tasks */}
                                {dayTasks.map(task => {
                                    // Calculate Position
                                    let start, end;
                                    let isAllDay = false;

                                    if (task.type === TaskType.EVENT && task.startDate) {
                                        const rawStart = new Date(task.startDate);
                                        const rawEnd = task.dueDate ? new Date(task.dueDate) : new Date(rawStart.getTime() + 60*60*1000); 
                                        isAllDay = task.allDay || false;

                                        // Clamp times to the current day boundaries for rendering in this column
                                        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
                                        const dayEnd = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);

                                        // Effective start is max of event start and day start
                                        start = rawStart < dayStart ? dayStart : rawStart;
                                        // Effective end is min of event end and day end
                                        end = rawEnd > dayEnd ? dayEnd : rawEnd;

                                    } else {
                                        // Tasks and Milestones are always "All Day" blocks in the grid
                                        start = new Date(date); 
                                        start.setHours(0,0,0,0);
                                        end = new Date(start);
                                        end.setHours(23,59,59,999);
                                        isAllDay = true;
                                    }

                                    // Sanity check if clamp resulted in invalid range (shouldn't happen with getTasksForDate filtering)
                                    if (end < start) return null;

                                    const startMins = start.getHours() * 60 + start.getMinutes();
                                    const durationMins = (end.getTime() - start.getTime()) / (1000 * 60);
                                    
                                    const top = isAllDay ? 0 : startMins * (pixelPerHr / 60);
                                    const height = isAllDay ? 30 : Math.max(30, durationMins * (pixelPerHr / 60)); 

                                    return (
                                        <div
                                            key={task.id}
                                            onClick={(e) => { e.stopPropagation(); onTaskClick(task); }}
                                            className={`
                                                absolute left-1 right-2 rounded border px-2 py-1 cursor-pointer transition-all hover:brightness-110 hover:z-30 shadow-sm
                                                flex flex-col justify-center
                                                ${task.type === TaskType.MILESTONE ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30' : getPriorityColor(task.priority)}
                                                ${task.status === TaskStatus.DONE ? 'opacity-60 grayscale' : 'opacity-90'}
                                                ${isAllDay ? 'static mb-1 mx-1 !h-auto !min-h-[28px] !w-auto bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 !text-slate-800 dark:!text-slate-200' : ''}
                                            `}
                                            style={!isAllDay ? { top: `${top}px`, height: `${height}px` } : {}}
                                            title={`${task.title} (${task.type})`}
                                        >
                                            <div className="flex items-center gap-1">
                                                {task.type === TaskType.MILESTONE && <Flag size={8} fill="currentColor" />}
                                                <div className="text-[11px] font-semibold truncate leading-tight">{task.title}</div>
                                            </div>
                                            {!isAllDay && height > 40 && start && (
                                                <div className="text-[10px] opacity-70 flex items-center gap-1 mt-0.5">
                                                    <Clock size={10} />
                                                    {start.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                 </div>
             </div>
        </div>
      );
  };

  return (
      <div className="h-full flex flex-col bg-surface border border-border rounded-xl overflow-hidden animate-in fade-in duration-300 shadow-xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-b border-border bg-slate-50 dark:bg-slate-900/30 gap-4">
            <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                <h2 className="text-xl font-bold text-txt-main tracking-tight min-w-[200px]">
                    {formatHeaderTitle()}
                </h2>
                <div className="flex items-center gap-0.5 bg-background rounded-lg p-0.5 border border-border">
                    <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-surface rounded-md text-txt-sec hover:text-txt-main transition-colors"><ChevronLeft size={16} /></button>
                    <button onClick={jumpToToday} className="px-3 py-1 text-xs font-medium text-txt-sec hover:text-txt-main transition-colors">Today</button>
                    <button onClick={() => navigate(1)} className="p-1.5 hover:bg-surface rounded-md text-txt-sec hover:text-txt-main transition-colors"><ChevronRight size={16} /></button>
                </div>
            </div>

            <div className="flex bg-background rounded-lg p-0.5 border border-border w-full sm:w-auto">
                 {['Month', 'Week', 'Day'].map((v) => (
                     <button
                        key={v}
                        onClick={() => setView(v.toLowerCase() as ViewMode)}
                        className={`flex-1 sm:flex-none px-4 py-1.5 text-xs font-medium rounded-md transition-all ${
                            view === v.toLowerCase() 
                            ? 'bg-primary text-white shadow-sm' 
                            : 'text-txt-sec hover:text-txt-main hover:bg-surface'
                        }`}
                     >
                        {v}
                     </button>
                 ))}
            </div>
        </div>

        {view === 'month' ? renderMonthGrid() : renderTimeGrid()}

      </div>
  );
};
