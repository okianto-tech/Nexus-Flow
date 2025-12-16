
import React, { useState, useEffect } from 'react';
import { Task, TaskStatus, Priority, Subtask, User, TaskType, Comment } from '../types';
import { geminiService } from '../services/geminiService';
import { X, Sparkles, Plus, Trash2, Eye, History, ArrowRight, Link, Calendar as CalendarIcon, Type, Info, Clock, MessageSquare, Send, CheckSquare, Square, Users, Flag, Layers } from 'lucide-react';
import { Button } from './Button';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Partial<Task>) => void;
  initialTask?: Task | null;
  initialDate?: Date; // New prop for calendar-initiated creation
  initialAllDay?: boolean; // Explicitly signal if the intent is All Day
  readOnly?: boolean;
  users: User[];
  allTasks?: Task[]; // Added to list available dependencies
  currentUser?: User;
  canComment?: boolean;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  initialTask,
  initialDate,
  initialAllDay = false,
  readOnly = false,
  users,
  allTasks = [],
  currentUser,
  canComment = true
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [type, setType] = useState<TaskType>(TaskType.TASK);
  const [startDate, setStartDate] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [allDay, setAllDay] = useState(false);
  const [assignees, setAssignees] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [dependencies, setDependencies] = useState<string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMilestone = type === TaskType.MILESTONE;
  const isEvent = type === TaskType.EVENT;
  const isTask = type === TaskType.TASK;

  // Helper to format date string for input based on allDay state
  const formatForInput = (dateStr?: string, isAllDay?: boolean) => {
    if (!dateStr) return '';
    // If it's all day, we want YYYY-MM-DD
    if (isAllDay) {
        return dateStr.split('T')[0];
    }
    // If it's timed, we want YYYY-MM-DDThh:mm
    if (dateStr.includes('T')) return dateStr.slice(0, 16);
    return `${dateStr}T09:00`; // Default time for legacy dates being converted
  };

  useEffect(() => {
    setError(null);
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
      setType(initialTask.type || TaskType.TASK);
      setAllDay(initialTask.allDay || false);
      setStartDate(initialTask.startDate || '');
      setDueDate(initialTask.dueDate || '');
      setAssignees(initialTask.assignees || []);
      setSubtasks(initialTask.subtasks || []); // Safety check
      setComments(initialTask.comments || []);
      setDependencies(initialTask.dependencies || []);
      setShowHistory(false);
    } else {
      resetForm();
      // Handle Calendar pre-fill
      if (initialDate) {
        // Construct local date strings to avoid UTC shifts
        const year = initialDate.getFullYear();
        const month = String(initialDate.getMonth() + 1).padStart(2, '0');
        const day = String(initialDate.getDate()).padStart(2, '0');
        const datePart = `${year}-${month}-${day}`;

        // Default type when clicking calendar is Event if time-specific (implied by view), or Task
        // But prompt says: If type is Event... If type is Task... implying we set defaults for both
        // We start with Task as default type, but populate dates so they are ready if user switches type.
        
        // Default Logic for clicking a cell:
        // Set Task Due Date = Clicked Date
        setDueDate(datePart);
        
        // Set Event Start/End = Clicked Date 9am-10am (local)
        const hours = '09';
        const minutes = '00';
        const startDateTime = `${datePart}T${hours}:${minutes}`;
        const endDateTime = `${datePart}T10:00`;
        setStartDate(startDateTime);
        
        // If All Day was requested (e.g. Month view click)
        if (initialAllDay) {
            setAllDay(true);
            setStartDate(datePart); 
            // For Event type, if all day, start/end are dates. 
            // For Task type, all day is implicit in "Due Date" usually, but let's sync.
        } else {
            setAllDay(false);
            // If we are in week view (not all day), we might want to default to Event type?
            // The prompt says "Pre-fill startDate... If type is Event...". It doesn't force a type.
            // We'll keep default type as TASK but pre-fill start/end in case they switch.
        }
      }
    }
  }, [initialTask, initialDate, initialAllDay, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setStatus(TaskStatus.TODO);
    setPriority(Priority.MEDIUM);
    setType(TaskType.TASK);
    setStartDate('');
    setDueDate('');
    setAllDay(false);
    setAssignees([]);
    setSubtasks([]);
    setComments([]);
    setDependencies([]);
    setShowHistory(false);
    setError(null);
  };

  const handleAllDayToggle = (checked: boolean) => {
    setAllDay(checked);
    // Adjust dates if necessary (strip time or add default time)
    if (checked) {
        if (startDate && startDate.includes('T')) setStartDate(startDate.split('T')[0]);
        if (dueDate && dueDate.includes('T')) setDueDate(dueDate.split('T')[0]);
    } else {
        if (startDate && !startDate.includes('T')) setStartDate(`${startDate}T09:00`);
        if (dueDate && !dueDate.includes('T')) setDueDate(`${dueDate}T10:00`);
    }
  };

  const handleEnhanceWithAI = async () => {
    if (!title || readOnly) return;
    setIsAiLoading(true);
    try {
      const enhanced = await geminiService.enhanceTask(title, description);
      setDescription(enhanced.description);
      
      const newSubtasks: Subtask[] = enhanced.subtasks.map(st => ({
        id: crypto.randomUUID(),
        title: st,
        completed: false
      }));
      setSubtasks(prev => [...prev, ...newSubtasks]);
      
      if (enhanced.priority && Object.values(Priority).includes(enhanced.priority as Priority)) {
        setPriority(enhanced.priority as Priority);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleSave = () => {
    if (!title || readOnly) return;

    // Validation for Calendar-initiated tasks
    if (initialDate) {
        if (isTask && !dueDate) {
            setError("Please set a due date.");
            return;
        }
        if (isEvent) {
             if (!startDate || !dueDate) {
                setError("Please set start and end times for the event.");
                return;
             }
             // Ensure end date is not before start date
             if (new Date(startDate) > new Date(dueDate)) {
                 setError("End time cannot be before start time.");
                 return;
             }
        }
        if (isMilestone && !dueDate) { // Milestone uses dueDate as target date
             setError("Please set a target date.");
             return;
        }
    }

    onSave({
      id: initialTask?.id,
      title,
      description,
      status,
      priority,
      type,
      assignees: isMilestone ? [] : assignees,
      allDay: isTask ? true : allDay, // Tasks are always date-based (effectively all day) for calendar
      startDate: isTask ? undefined : (startDate || undefined), // Tasks hide start date
      dueDate: dueDate || undefined,
      subtasks: isMilestone ? [] : subtasks,
      comments: isMilestone ? [] : comments,
      dependencies,
      createdAt: initialTask?.createdAt || Date.now()
    });
    onClose();
  };

  const handleAddComment = () => {
    if (!newComment.trim() || !currentUser || !canComment) return;
    
    const comment: Comment = {
      id: crypto.randomUUID(),
      text: newComment,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      createdAt: Date.now()
    };
    
    setComments([...comments, comment]);
    setNewComment('');
  };

  const toggleAssignee = (userId: string) => {
    if (readOnly) return;
    if (assignees.includes(userId)) {
      setAssignees(assignees.filter(id => id !== userId));
    } else {
      setAssignees([...assignees, userId]);
    }
  };
  
  const toggleDependency = (taskId: string) => {
    if (readOnly) return;
    if (dependencies.includes(taskId)) {
      setDependencies(dependencies.filter(id => id !== taskId));
    } else {
      setDependencies([...dependencies, taskId]);
    }
  };

  const addSubtask = () => {
    if (readOnly) return;
    setSubtasks([...subtasks, { id: crypto.randomUUID(), title: '', completed: false }]);
  };

  const updateSubtask = (id: string, text: string) => {
    if (readOnly) return;
    setSubtasks(subtasks.map(st => st.id === id ? { ...st, title: text } : st));
  };

  const deleteSubtask = (id: string) => {
    if (readOnly) return;
    setSubtasks(subtasks.filter(st => st.id !== id));
  };

  const formatHistoryTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const formatCommentTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-5xl max-h-[95vh] rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-background/50 shrink-0">
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-lg ${
                isEvent ? 'bg-purple-500/10 text-purple-500' : 
                isMilestone ? 'bg-amber-500/10 text-amber-500' :
                'bg-indigo-500/10 text-indigo-500'
             }`}>
                {isEvent ? <CalendarIcon size={20} /> : 
                 isMilestone ? <Flag size={20} /> :
                 <Layers size={20} />}
             </div>
             <div>
                <h2 className="text-lg font-semibold text-txt-main leading-tight">
                  {initialTask ? (readOnly ? 'View Item' : 'Edit Item') : 'New Item'}
                </h2>
                <p className="text-xs text-txt-sec">
                   {initialTask ? `Created ${new Date(initialTask.createdAt).toLocaleDateString()}` : 'Create a new item'}
                </p>
             </div>
             {readOnly && (
               <span className="px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-700 text-txt-sec text-[10px] uppercase font-bold tracking-wider border border-border flex items-center gap-1">
                 <Eye size={10} /> Read Only
               </span>
             )}
          </div>
          <button onClick={onClose} className="text-txt-sec hover:text-txt-main transition-colors hover:bg-background p-2 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Content - Scrollable Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
           <div className="p-6 space-y-6">
              
              {/* Title Section */}
              <div className="space-y-2">
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-txt-sec uppercase tracking-wider mb-1.5 block">Title</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={isMilestone ? "e.g., Phase 1 Complete" : "e.g., Launch Website Redesign"}
                        disabled={readOnly}
                        autoFocus={!initialTask && !!initialDate}
                        className="w-full bg-background border border-border rounded-lg px-4 py-3 text-lg font-medium text-txt-main placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                  {!readOnly && !isMilestone && (
                    <div className="pt-6">
                         <Button 
                            variant="secondary" 
                            onClick={handleEnhanceWithAI}
                            disabled={!title || isAiLoading}
                            isLoading={isAiLoading}
                            icon={<Sparkles size={16} className="text-purple-400" />}
                            className="h-[50px]"
                            title="Auto-generate description and subtasks"
                            >
                            AI Assist
                        </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                 
                 {/* Left Column (Main Content) */}
                 <div className="lg:col-span-2 space-y-8">
                    
                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-txt-sec uppercase tracking-wider mb-1 block">Description</label>
                        <textarea 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={6}
                        disabled={readOnly}
                        placeholder="Add detailed instructions, context, and requirements..."
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-txt-main placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none disabled:opacity-60 disabled:cursor-not-allowed leading-relaxed"
                        />
                    </div>

                    {!isMilestone && (
                        <>
                            {/* Subtasks */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-txt-sec uppercase tracking-wider flex items-center gap-2">
                                        <CheckSquare size={14} /> Subtasks
                                    </label>
                                    {!readOnly && (
                                        <button 
                                        onClick={addSubtask}
                                        className="text-xs text-primary hover:text-indigo-400 font-medium flex items-center gap-1 hover:bg-primary/10 px-2 py-1 rounded transition-colors"
                                        >
                                        <Plus size={14} /> Add Item
                                        </button>
                                    )}
                                </div>
                                <div className="space-y-2">
                                {subtasks.map((st, idx) => (
                                    <div key={st.id} className="flex items-start gap-3 group bg-background p-2 rounded-lg border border-transparent hover:border-border transition-colors">
                                        <button
                                            onClick={() => !readOnly && setSubtasks(subtasks.map(s => s.id === st.id ? { ...s, completed: !s.completed } : s))}
                                            className={`mt-1 flex-shrink-0 ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
                                        >
                                            {st.completed ? (
                                                <CheckSquare size={18} className="text-emerald-500" />
                                            ) : (
                                                <Square size={18} className="text-slate-400 hover:text-slate-500 transition-colors" />
                                            )}
                                        </button>
                                        <input 
                                            type="text" 
                                            value={st.title}
                                            onChange={(e) => updateSubtask(st.id, e.target.value)}
                                            disabled={readOnly}
                                            className={`flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 placeholder-slate-400 disabled:opacity-60 ${st.completed ? 'text-slate-400 line-through' : 'text-txt-main'}`}
                                            placeholder="What needs to be done?"
                                        />
                                        {!readOnly && (
                                            <button 
                                            onClick={() => deleteSubtask(st.id)}
                                            className="text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                                            >
                                            <Trash2 size={14} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                                {subtasks.length === 0 && (
                                    <div className="text-sm text-txt-sec italic p-4 border border-dashed border-border rounded-lg text-center bg-background/50">
                                        No subtasks yet. Break down this task into smaller steps.
                                    </div>
                                )}
                                </div>
                            </div>

                            {/* Comments */}
                            <div className="pt-6 border-t border-border">
                                <div className="flex items-center gap-2 text-sm text-txt-sec mb-6">
                                    <MessageSquare size={16} />
                                    <span className="font-semibold">Comments</span>
                                    <span className="text-xs bg-background px-2 py-0.5 rounded-full border border-border">{comments.length}</span>
                                </div>
                                
                                <div className="space-y-6 mb-6">
                                {comments.map((comment) => (
                                    <div key={comment.id} className="flex gap-4 group">
                                        <img 
                                        src={comment.userAvatar} 
                                        alt={comment.userName} 
                                        className="w-8 h-8 rounded-full object-cover bg-slate-200 dark:bg-slate-700 ring-2 ring-background"
                                        />
                                        <div className="flex-1">
                                        <div className="flex items-baseline gap-2 mb-1">
                                            <span className="text-sm font-semibold text-txt-main">{comment.userName}</span>
                                            <span className="text-xs text-txt-sec">{formatCommentTime(comment.createdAt)}</span>
                                        </div>
                                        <div className="text-sm text-txt-main bg-background p-3 rounded-r-xl rounded-bl-xl border border-border leading-relaxed">
                                            {comment.text}
                                        </div>
                                        </div>
                                    </div>
                                ))}
                                {comments.length === 0 && (
                                    <p className="text-sm text-txt-sec italic text-center py-4">No comments yet.</p>
                                )}
                                </div>

                                {/* Add Comment Input */}
                                {!readOnly && currentUser && canComment && (
                                    <div className="flex gap-3 items-start">
                                        <img 
                                            src={currentUser.avatar} 
                                            alt={currentUser.name} 
                                            className="w-8 h-8 rounded-full object-cover bg-slate-200 dark:bg-slate-700 mt-1"
                                        />
                                        <div className="flex-1 relative">
                                            <textarea 
                                                value={newComment}
                                                onChange={(e) => setNewComment(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleAddComment();
                                                    }
                                                }}
                                                placeholder="Write a comment... (Press Enter to send)"
                                                rows={2}
                                                className="w-full bg-background border border-border rounded-xl pl-4 pr-12 py-3 text-sm text-txt-main placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
                                            />
                                            <button 
                                                onClick={handleAddComment}
                                                disabled={!newComment.trim()}
                                                className="absolute right-3 bottom-3 p-1.5 text-white bg-primary rounded-lg hover:bg-indigo-600 disabled:opacity-50 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed transition-colors shadow-sm"
                                            >
                                                <Send size={14} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {!readOnly && currentUser && !canComment && (
                                    <div className="text-sm text-txt-sec italic p-3 bg-background rounded-lg text-center border border-border">
                                        You do not have permission to comment on tasks.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                 </div>

                 {/* Right Column (Sidebar / Metadata) */}
                 <div className="space-y-6">
                    
                    {/* Properties Panel */}
                    <div className="bg-background rounded-xl border border-border overflow-hidden">
                        <div className="p-3 border-b border-border bg-slate-100 dark:bg-slate-800/50 text-xs font-semibold text-txt-sec uppercase tracking-wider">
                            Properties
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs text-txt-sec font-medium">Type</label>
                                <div className="flex bg-surface border border-border rounded-lg p-1">
                                    {/* Milestone is ONLY shown if we are editing an existing milestone. We cannot create new ones here or switch to it. */}
                                    {Object.values(TaskType)
                                        .filter(t => t !== TaskType.MILESTONE || (initialTask?.type === TaskType.MILESTONE && readOnly))
                                        .map(t => (
                                        <button
                                        key={t}
                                        onClick={() => !readOnly && setType(t)}
                                        disabled={readOnly || (isMilestone && t !== TaskType.MILESTONE)} // If it is a milestone, lock type
                                        className={`flex-1 text-[10px] uppercase tracking-wide py-1.5 rounded-md font-semibold transition-all ${
                                            type === t 
                                            ? 'bg-slate-200 dark:bg-slate-700 text-txt-main shadow-sm' 
                                            : 'text-txt-sec hover:text-txt-main'
                                        }`}
                                        >
                                        {t}
                                        </button>
                                    ))}
                                    {/* If it is a Milestone, render a visual indicator that it is one, since we filtered it out of selection */}
                                    {isMilestone && !readOnly && (
                                         <div className="flex-1 text-[10px] uppercase tracking-wide py-1.5 rounded-md font-semibold bg-amber-500/20 text-amber-500 text-center">
                                            Milestone
                                         </div>
                                    )}
                                </div>
                            </div>
                            
                            {!isMilestone && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs text-txt-sec font-medium">Status</label>
                                        <select 
                                            value={status}
                                            onChange={(e) => setStatus(e.target.value as TaskStatus)}
                                            disabled={readOnly}
                                            className="w-full bg-surface border border-border rounded-lg px-2 py-2 text-sm text-txt-main focus:border-primary outline-none"
                                        >
                                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs text-txt-sec font-medium">Priority</label>
                                        <select 
                                            value={priority}
                                            onChange={(e) => setPriority(e.target.value as Priority)}
                                            disabled={readOnly}
                                            className="w-full bg-surface border border-border rounded-lg px-2 py-2 text-sm text-txt-main focus:border-primary outline-none"
                                        >
                                            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Dates Panel */}
                    <div className="bg-background rounded-xl border border-border overflow-hidden">
                        <div className="p-3 border-b border-border bg-slate-100 dark:bg-slate-800/50 flex justify-between items-center">
                            <span className="text-xs font-semibold text-txt-sec uppercase tracking-wider">
                                {isEvent ? 'Timeline' : 'Date'}
                            </span>
                            {isEvent && (
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-txt-sec font-medium uppercase">All Day</span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={allDay}
                                            onChange={(e) => handleAllDayToggle(e.target.checked)}
                                            disabled={readOnly}
                                            className="sr-only peer" 
                                        />
                                        <div className="w-7 h-4 bg-slate-400 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary"></div>
                                    </label>
                                </div>
                            )}
                        </div>
                        <div className="p-4 space-y-3">
                            {error && (
                                <div className="text-xs text-red-500 bg-red-500/10 p-2 rounded border border-red-500/20 mb-2 flex items-center gap-1">
                                    <Info size={12} /> {error}
                                </div>
                            )}
                             {!initialTask && initialDate && (
                                <div className="text-xs text-indigo-500 bg-indigo-500/10 p-2.5 rounded-lg border border-indigo-500/20 mb-3 flex items-center gap-2">
                                    <Sparkles size={14} className="shrink-0 text-indigo-500" /> 
                                    <span>Date & time auto-filled from calendar.</span>
                                </div>
                            )}

                            {isEvent && (
                                <div className="space-y-1.5">
                                    <label className="text-xs text-txt-sec flex items-center gap-1">Start</label>
                                    <input 
                                        type={allDay ? "date" : "datetime-local"} 
                                        value={formatForInput(startDate, allDay)}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        disabled={readOnly}
                                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-txt-main focus:border-primary outline-none"
                                    />
                                </div>
                            )}
                            
                            <div className="space-y-1.5">
                                <label className="text-xs text-txt-sec flex items-center gap-1">
                                    {isEvent ? 'End' : isMilestone ? 'Target Date' : 'Due Date'}
                                </label>
                                <input 
                                    type={isTask || isMilestone ? "date" : allDay ? "date" : "datetime-local"}
                                    value={formatForInput(dueDate, (isTask || isMilestone) ? true : allDay)}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    disabled={readOnly}
                                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-txt-main focus:border-primary outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Assignees Panel */}
                    {!isMilestone && (
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-txt-sec uppercase tracking-wider flex items-center gap-2">
                                <Users size={14} /> Assignees
                            </label>
                            <div className="bg-background border border-border rounded-xl p-3 min-h-[60px] max-h-[150px] overflow-y-auto custom-scrollbar">
                                <div className="flex flex-wrap gap-2">
                                {users.map(user => {
                                    const isSelected = assignees.includes(user.id);
                                    return (
                                    <button
                                        key={user.id}
                                        onClick={() => toggleAssignee(user.id)}
                                        disabled={readOnly}
                                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                        isSelected 
                                            ? 'bg-primary/20 border-primary text-primary' 
                                            : 'bg-surface border-border text-txt-sec hover:border-slate-400 hover:text-txt-main'
                                        } ${readOnly ? 'cursor-not-allowed opacity-75' : ''}`}
                                    >
                                        <img src={user.avatar} alt={user.name} className="w-4 h-4 rounded-full object-cover" />
                                        {user.name}
                                    </button>
                                    );
                                })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dependencies Panel */}
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-txt-sec uppercase tracking-wider flex items-center gap-2">
                            <Link size={14} /> Prerequisites
                        </label>
                        <div className="bg-background border border-border rounded-xl p-3 max-h-[150px] overflow-y-auto custom-scrollbar">
                            {allTasks.filter(t => t.id !== initialTask?.id).length === 0 ? (
                            <p className="text-xs text-txt-sec italic text-center py-2">No other tasks available.</p>
                            ) : (
                            <div className="space-y-1">
                                {allTasks
                                .filter(t => t.id !== initialTask?.id)
                                .map(task => {
                                    const isSelected = dependencies.includes(task.id);
                                    return (
                                    <div 
                                        key={task.id}
                                        onClick={() => toggleDependency(task.id)}
                                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border ${
                                        isSelected ? 'bg-indigo-500/10 border-indigo-500/30' : 'hover:bg-surface border-transparent'
                                        }`}
                                    >
                                        <div className={`w-3 h-3 rounded-sm border flex items-center justify-center ${isSelected ? 'bg-primary border-primary' : 'border-slate-400'}`}>
                                            {isSelected && <CheckSquare size={10} className="text-white" />}
                                        </div>
                                        <span className={`text-xs truncate ${isSelected ? 'text-indigo-500 dark:text-indigo-300' : 'text-txt-sec'}`}>
                                        {task.title}
                                        </span>
                                    </div>
                                    );
                                })}
                            </div>
                            )}
                        </div>
                    </div>

                    {/* History Section - Collapsible or Footer */}
                    {initialTask && initialTask.history && initialTask.history.length > 0 && (
                        <div className="pt-4 border-t border-border">
                             <button 
                                onClick={() => setShowHistory(!showHistory)}
                                className="w-full flex items-center justify-between text-xs text-txt-sec hover:text-txt-main transition-colors py-2"
                            >
                                <span className="flex items-center gap-2"><History size={14} /> Activity Log</span>
                                <span>{showHistory ? 'Hide' : 'Show'}</span>
                            </button>
                            
                            {showHistory && (
                                <div className="mt-2 space-y-3 pl-2 border-l border-border max-h-[200px] overflow-y-auto custom-scrollbar">
                                    {initialTask.history.slice().reverse().map(log => (
                                    <div key={log.id} className="relative pl-4 pb-1">
                                        <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-slate-400 border-2 border-surface"></div>
                                        <div className="flex flex-col">
                                            <div className="text-[11px] text-txt-sec">
                                                <span className="font-semibold text-txt-main">{log.userName}</span> 
                                                <span className="mx-1 text-slate-400">•</span>
                                                {formatHistoryTime(log.timestamp)}
                                            </div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                                 {log.action === 'created' ? 'Created task' : `Updated ${log.field}`}
                                                 {log.action === 'updated' && log.oldValue && (
                                                     <span className="block mt-0.5 opacity-70">
                                                        {log.oldValue} <ArrowRight size={8} className="inline mx-0.5" /> {log.newValue}
                                                     </span>
                                                 )}
                                            </div>
                                        </div>
                                    </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                 </div>
              </div>
           </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-background/50 flex justify-end gap-3 shrink-0 z-10">
          <Button variant="ghost" onClick={onClose}>
            {readOnly ? 'Close' : 'Cancel'}
          </Button>
          {!readOnly && (
            <Button onClick={handleSave} disabled={!title}>
              {initialTask ? 'Save Changes' : (isMilestone ? 'Save Milestone' : 'Create Item')}
            </Button>
          )}
        </div>

      </div>
    </div>
  );
};
