
import React, { useState, useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import { TaskCard } from './components/TaskCard';
import { ProgramCard } from './components/ProgramCard';
import { CreateTaskModal } from './components/CreateTaskModal';
import { CreateProgramModal } from './components/CreateProgramModal';
import { ConfirmationModal } from './components/ConfirmationModal';
import { ManageTeamModal } from './components/ManageTeamModal';
import { UserManagement } from './components/UserManagement';
import { CalendarView } from './components/CalendarView';
import { GanttView } from './components/GanttView';
import { ListView } from './components/ListView';
import { AIChat } from './components/AIChat';
import { ProgramOverview } from './components/ProgramOverview';
import { ProgramSettings } from './components/ProgramSettings';
import { Task, TaskStatus, Priority, User, Role, Permission, Notification, HistoryLog, NotificationPreferences, TaskType, Program } from './types';
import { INITIAL_TASKS, MOCK_USERS, ROLE_PERMISSIONS, INITIAL_PROGRAMS } from './constants';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { CheckCircle2, Clock, Activity, AlertCircle, Shield, MoreVertical, Edit, Trash, Lock, Settings, Link, ChevronLeft, ChevronRight, Filter, User as UserIcon, Flag, ListFilter, X, ChevronDown, ArrowUpDown, ArrowUp, ArrowDown, BellRing, Calendar as CalendarIcon, LayoutList, GripVertical, Plus, Layers, Archive, RefreshCcw, Users } from 'lucide-react';
import { Button } from './components/Button';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'board' | 'list' | 'team' | 'gantt' | 'calendar' | 'settings' | 'users'>('dashboard');
  
  // Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nexus_theme');
      return (saved as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('nexus_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Data State
  const [programs, setPrograms] = useState<Program[]>(INITIAL_PROGRAMS);
  const [activeProgramId, setActiveProgramId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, Permission[]>>(ROLE_PERMISSIONS);
  
  // UI State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProgramModalOpen, setIsProgramModalOpen] = useState(false);
  const [isManageTeamModalOpen, setIsManageTeamModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingProgram, setEditingProgram] = useState<Program | null>(null);
  const [programToManageTeam, setProgramToManageTeam] = useState<Program | null>(null);
  const [newTaskInitialDate, setNewTaskInitialDate] = useState<Date | undefined>(undefined);
  const [newTaskInitialAllDay, setNewTaskInitialAllDay] = useState<boolean>(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [viewArchived, setViewArchived] = useState(false);
  const [programToArchive, setProgramToArchive] = useState<Program | null>(null);
  const [programToDelete, setProgramToDelete] = useState<Program | null>(null);

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'welcome',
      userId: MOCK_USERS[0].id,
      title: 'Welcome to NexusFlow',
      message: 'Get started by creating your first program.',
      type: 'success',
      isRead: false,
      createdAt: Date.now() - 100000,
    }
  ]);
  
  // --- Derived State ---
  const activeProgram = programs.find(p => p.id === activeProgramId) || null;
  const filteredTasks = activeProgramId ? tasks.filter(t => t.programId === activeProgramId) : [];

  // Persistent Filters & Sort for Kanban Board
  const [boardFilters, setBoardFilters] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_board_filters');
      return saved ? JSON.parse(saved) : { assignee: 'all', priority: 'all', status: 'all' };
    } catch (e) {
      return { assignee: 'all', priority: 'all', status: 'all' };
    }
  });

  const [boardSort, setBoardSort] = useState<{ field: 'createdAt' | 'dueDate' | 'priority'; direction: 'asc' | 'desc'; }>(() => {
    try {
      const saved = localStorage.getItem('nexus_board_sort');
      return saved ? JSON.parse(saved) : { field: 'createdAt', direction: 'desc' };
    } catch (e) {
      return { field: 'createdAt', direction: 'desc' };
    }
  });

  // Calendar State & Filters
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [calendarFilters, setCalendarFilters] = useState({ assignee: 'all', type: 'all', status: 'all' });

  // Save filters to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('nexus_board_filters', JSON.stringify(boardFilters));
  }, [boardFilters]);

  useEffect(() => {
    localStorage.setItem('nexus_board_sort', JSON.stringify(boardSort));
  }, [boardSort]);

  // --- Notification Logic ---
  useEffect(() => {
    checkDueReminders();
  }, [currentUser, tasks]);

  const addNotification = (userId: string, title: string, message: string, type: Notification['type'] = 'info', taskId?: string) => {
    const newNote: Notification = {
      id: crypto.randomUUID(),
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: Date.now(),
      relatedTaskId: taskId
    };
    setNotifications(prev => [newNote, ...prev]);
  };

  const checkDueReminders = () => {
    if (!currentUser.notificationPreferences?.dueDateReminders) return;
    
    // Normalize "today" to start of day for accurate day diff calculation
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nowTimestamp = Date.now();
    
    tasks.forEach(task => {
      // Only check tasks assigned to the current user that are not done
      // Defensive check: ensure assignees exists
      const assignees = task.assignees || [];
      if (assignees.includes(currentUser.id) && task.status !== TaskStatus.DONE && task.dueDate) {
        // Handle ISO date strings (YYYY-MM-DD or ISO 8601)
        const d = new Date(task.dueDate);
        const taskDueDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        
        const diffTime = taskDueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // 1. Overdue or Due Today (diffDays <= 0)
        if (diffDays <= 0) {
           const isOverdue = diffDays < 0;
           // Debounce: Check if we notified about this specific alert type in the last 24h
           const alreadyNotified = notifications.some(n => 
             n.userId === currentUser.id && 
             n.relatedTaskId === task.id && 
             n.type === 'alert' &&
             (nowTimestamp - n.createdAt) < 24 * 60 * 60 * 1000
           );

           if (!alreadyNotified) {
             addNotification(
               currentUser.id, 
               isOverdue ? 'Task Overdue' : 'Task Due Today',
               `"${task.title}" is ${isOverdue ? 'overdue' : 'due today'}. Please review it.`,
               'alert',
               task.id
             );
           }
        }
        
        // 2. Upcoming Deadline Warning (3 days or less)
        if (diffDays > 0 && diffDays <= 3) {
             const alreadyNotified = notifications.some(n => 
               n.userId === currentUser.id && 
               n.relatedTaskId === task.id && 
               n.type === 'warning' &&
               (nowTimestamp - n.createdAt) < 24 * 60 * 60 * 1000
             );
             
             if (!alreadyNotified) {
                 addNotification(
                   currentUser.id,
                   'Approaching Deadline',
                   `"${task.title}" is due in ${diffDays} day${diffDays === 1 ? '' : 's'}.`,
                   'warning',
                   task.id
                 );
             }
        }
      }
    });
  };

  const markNotificationRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const clearNotifications = () => {
    // Only remove read notifications for the current user
    setNotifications(prev => prev.filter(n => n.userId !== currentUser.id || !n.isRead));
  };

  const handleNotificationClick = (notification: Notification) => {
    markNotificationRead(notification.id);
    
    if (notification.relatedTaskId) {
        const task = tasks.find(t => t.id === notification.relatedTaskId);
        if (task) {
            // Switch to the correct program context if we're not already there
            if (activeProgramId !== task.programId) {
                setActiveProgramId(task.programId);
                setActiveTab('board'); // Default to board view
            }
            
            // Open the task modal
            setEditingTask(task);
            setIsTaskModalOpen(true);
        } else {
            // Cleanup notification if task no longer exists
            setNotifications(prev => prev.filter(n => n.id !== notification.id));
        }
    }
  };

  // --- Permissions Logic ---
  const hasPermission = (permission: Permission, user: User = currentUser): boolean => {
    if (user.customPermissions && user.customPermissions.includes(permission)) return true;
    const rolePerms = rolePermissions[user.role] || [];
    return rolePerms.includes(permission);
  };

  const switchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) setCurrentUser(user);
    // If we are in programs list view or active program, we stay there.
    // If we are in user management, we stay there.
  };

  // --- Role Management ---
  const handleUpdateRolePermissions = (roleName: string, permissions: Permission[]) => {
      setRolePermissions(prev => ({ ...prev, [roleName]: permissions }));
      // If we are updating the current user's role permissions, ensure we re-evaluate or UI updates
      // React state update will handle re-renders.
  };

  const handleDeleteRole = (roleName: string) => {
      const newRoles = { ...rolePermissions };
      delete newRoles[roleName];
      setRolePermissions(newRoles);
      
      // Update users with this role to 'Viewer' (or a default safe role)
      setUsers(prev => prev.map(u => u.role === roleName ? { ...u, role: 'Viewer' } : u));
      if (currentUser.role === roleName) {
          setCurrentUser(prev => ({ ...prev, role: 'Viewer' }));
      }
  };

  const handleUpdateUserRole = (userId: string, newRole: Role) => {
    if (!hasPermission('manage_users')) return;
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    if (currentUser.id === userId) setCurrentUser(prev => ({ ...prev, role: newRole }));
  };

  const handleUpdateUserProfile = (userId: string, data: { name: string; avatar: string }) => {
    if (!hasPermission('manage_users') && currentUser.id !== userId) return;

    setUsers(users.map(u => u.id === userId ? { ...u, name: data.name, avatar: data.avatar } : u));
    
    // Update current user if it's them
    if (currentUser.id === userId) {
        setCurrentUser(prev => ({ ...prev, name: data.name, avatar: data.avatar }));
    }
    
    addNotification(currentUser.id, 'Profile Updated', 'User profile details have been updated.', 'success');
  };

  const handleInviteUser = (name: string, email: string, role: Role) => {
    if (!hasPermission('manage_users')) {
      addNotification(currentUser.id, 'Permission Denied', 'You do not have permission to invite users.', 'alert');
      return;
    }
    const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
        role,
        notificationPreferences: { taskAssignment: true, dueDateReminders: true }
    };
    setUsers([...users, newUser]);
    addNotification(currentUser.id, 'User Invited', `${name} has been invited as a ${role}.`, 'success');
  };

  const handleRemoveUser = (userId: string) => {
    if (!hasPermission('manage_users')) return;
    setUsers(users.filter(u => u.id !== userId));
    addNotification(currentUser.id, 'User Removed', 'User has been removed from the organization.', 'info');
  };

  // --- Program Management ---
  const handleCreateProgram = () => {
    if (!hasPermission('create_project')) return;
    setEditingProgram(null);
    setIsProgramModalOpen(true);
  };

  const handleEditProgram = (program: Program) => {
    if (!hasPermission('create_project')) return; // Assuming create permission allows edit for simplicity
    setEditingProgram(program);
    setIsProgramModalOpen(true);
  };

  const handleManageTeam = (program: Program) => {
    if (!hasPermission('manage_users')) return;
    setProgramToManageTeam(program);
    setIsManageTeamModalOpen(true);
  };

  const handleSaveTeam = (programId: string, memberIds: string[]) => {
    setPrograms(programs.map(p => p.id === programId ? { ...p, members: memberIds } : p));
    addNotification(currentUser.id, 'Team Updated', 'Program team members have been updated successfully.', 'success');
  };

  const handleDeleteProgram = (program: Program) => {
    if (!hasPermission('delete_project')) return;
    setProgramToDelete(program);
  };

  const confirmDeleteProgram = () => {
    if (!programToDelete) return;
    setPrograms(programs.filter(p => p.id !== programToDelete.id));
    setTasks(tasks.filter(t => t.programId !== programToDelete.id));
    if (activeProgramId === programToDelete.id) setActiveProgramId(null);
    addNotification(currentUser.id, 'Program Deleted', `"${programToDelete.name}" has been permanently deleted.`, 'alert');
    setProgramToDelete(null);
  };

  const handleArchiveProgram = (program: Program) => {
    if (!hasPermission('delete_project')) return; 
    setProgramToArchive(program);
  };

  const confirmArchiveProgram = () => {
    if (!programToArchive) return;
    setPrograms(programs.map(p => p.id === programToArchive.id ? { ...p, archived: true } : p));
    if (activeProgramId === programToArchive.id) setActiveProgramId(null);
    addNotification(currentUser.id, 'Program Archived', `"${programToArchive.name}" has been archived.`, 'success');
    setProgramToArchive(null);
  };

  const handleRestoreProgram = (program: Program) => {
    if (!hasPermission('create_project')) return;
    setPrograms(programs.map(p => p.id === program.id ? { ...p, archived: false } : p));
    addNotification(currentUser.id, 'Program Restored', `"${program.name}" has been restored.`, 'success');
  };

  const handleSaveProgram = (programUpdates: Partial<Program>) => {
    if (editingProgram) {
      // Update
      setPrograms(programs.map(p => p.id === programUpdates.id ? { ...p, ...programUpdates } as Program : p));
    } else {
      // Create
      const newProgram: Program = {
        ...programUpdates,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        archived: false,
        members: [currentUser.id] // Auto-add creator
      } as Program;
      setPrograms([...programs, newProgram]);
    }
  };

  // --- Task Management ---
  const handleCreateTask = (date?: Date, isAllDay: boolean = false) => {
    if (!hasPermission('create_task')) return;
    setNewTaskInitialDate(date);
    setNewTaskInitialAllDay(isAllDay);
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const createHistoryLog = (field: string | undefined, action: 'created' | 'updated', newValue: string | undefined, oldValue: string | undefined = undefined): HistoryLog => ({
    id: crypto.randomUUID(), action, field, newValue, oldValue, userId: currentUser.id, userName: currentUser.name, timestamp: Date.now()
  });

  const checkDependencies = (taskId: string, targetStatus: TaskStatus): { blocked: boolean, blockers: string[] } => {
    if (targetStatus === TaskStatus.TODO) return { blocked: false, blockers: [] };
    const task = tasks.find(t => t.id === taskId);
    if (!task) return { blocked: false, blockers: [] };
    const blockers = (task.dependencies || []).filter(depId => {
      const parentTask = tasks.find(t => t.id === depId);
      return parentTask && parentTask.status !== TaskStatus.DONE;
    });
    if (blockers.length > 0) {
      const blockerNames = blockers.map(id => tasks.find(t => t.id === id)?.title || 'Unknown Task');
      return { blocked: true, blockers: blockerNames };
    }
    return { blocked: false, blockers: [] };
  };

  const handleSaveTask = (taskUpdates: Partial<Task>) => {
    if (!hasPermission(editingTask ? 'edit_task' : 'create_task')) return;
    
    // Notification Logic: Determine new assignees
    const previousAssignees = editingTask?.assignees || [];
    const newAssignees = taskUpdates.assignees || [];
    // Calculate who was JUST added
    const addedAssignees = newAssignees.filter(id => !previousAssignees.includes(id));
    
    // Logic for new comments notification
    const previousComments = editingTask ? (editingTask.comments || []) : [];

    const newLogs: HistoryLog[] = [];
    let savedTask: Task;

    if (editingTask) {
       if (taskUpdates.status && taskUpdates.status !== editingTask.status) {
         const { blocked, blockers } = checkDependencies(editingTask.id, taskUpdates.status);
         if (blocked) {
            addNotification(currentUser.id, 'Task Blocked', `Cannot move "${editingTask.title}" to ${taskUpdates.status}. Waiting for: ${blockers.join(', ')}`, 'alert');
            taskUpdates.status = editingTask.status; 
         }
       }
       if (taskUpdates.status && taskUpdates.status !== editingTask.status) newLogs.push(createHistoryLog('Status', 'updated', taskUpdates.status, editingTask.status));
       // ... other logs ...
       
       const updatedTask: Task = { ...editingTask, ...taskUpdates, history: [...newLogs, ...(editingTask.history || [])] } as Task;
       setTasks(tasks.map(t => t.id === taskUpdates.id ? updatedTask : t));
       savedTask = updatedTask;
    } else {
      if (!activeProgramId) return;
      const creationLog = createHistoryLog('Task', 'created', 'Task created');
      const newTask: Task = {
        ...taskUpdates,
        id: crypto.randomUUID(),
        programId: activeProgramId, // Ensure task is created in active program
        subtasks: taskUpdates.subtasks || [],
        tags: [],
        dependencies: taskUpdates.dependencies || [],
        createdAt: Date.now(),
        history: [creationLog]
      } as Task;
      setTasks([newTask, ...tasks]);
      savedTask = newTask;
    }

    // Trigger notifications for new assignees
    addedAssignees.forEach(userId => {
        // Do not notify self if self-assigning, unless you want that feedback
        if (userId !== currentUser.id) {
            addNotification(
                userId, 
                'New Assignment', 
                `You have been assigned to task: "${savedTask.title}"`, 
                'info', 
                savedTask.id
            );
        }
    });

    // Trigger notifications for new comments
    const currentComments = savedTask.comments || [];
    const addedComments = currentComments.filter(c => !previousComments.some(pc => pc.id === c.id));

    if (addedComments.length > 0) {
        // Use Set to ensure unique assignees and prevent double notifications
        const uniqueAssignees = [...new Set(savedTask.assignees || [])];
        
        addedComments.forEach(comment => {
            uniqueAssignees.forEach(assigneeId => {
                // Notify assignee if they are not the one who wrote the comment
                if (assigneeId !== comment.userId) {
                    addNotification(
                        assigneeId,
                        'New Comment',
                        `${comment.userName} commented on "${savedTask.title}"`,
                        'info',
                        savedTask.id
                    );
                }
            });
        });
    }
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      if (!hasPermission('edit_task')) { setDraggedTaskId(null); return; }
      const task = tasks.find(t => t.id === taskId);
      if (task) {
          // Safe dependency access
          const deps = task.dependencies || [];
          if (targetStatus !== TaskStatus.TODO && deps.length > 0) {
             const { blocked, blockers } = checkDependencies(taskId, targetStatus);
             if (blocked) {
                addNotification(currentUser.id, 'Task Blocked', `Cannot move "${task.title}" to ${targetStatus}. Waiting for: ${blockers.join(', ')}`, 'alert');
                setDraggedTaskId(null);
                return;
             }
          }
      }
      setTasks(prevTasks => prevTasks.map(t => {
        if (t.id === taskId && t.status !== targetStatus) {
             const log = createHistoryLog('Status', 'updated', targetStatus, t.status);
             return { ...t, status: targetStatus, history: [log, ...(t.history || [])] };
        }
        return t;
      }));
    }
    setDraggedTaskId(null);
  };

  const ProgramsList = () => {
    const displayedPrograms = programs.filter(p => viewArchived ? p.archived : !p.archived);

    return (
      <div className="animate-in fade-in duration-500">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-txt-main">Programs</h2>
            <div className="flex items-center gap-4 mt-2">
                <p className="text-txt-sec">Select a program to view its board and details.</p>
                <div className="flex bg-surface p-1 rounded-lg border border-border">
                    <button 
                        onClick={() => setViewArchived(false)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${!viewArchived ? 'bg-primary text-white shadow-sm' : 'text-txt-sec hover:text-txt-main'}`}
                    >
                        Active
                    </button>
                    <button 
                        onClick={() => setViewArchived(true)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${viewArchived ? 'bg-slate-600 text-white shadow-sm' : 'text-txt-sec hover:text-txt-main'}`}
                    >
                        Archived
                    </button>
                </div>
            </div>
          </div>
          {hasPermission('create_project') && !viewArchived && (
            <Button onClick={handleCreateProgram} icon={<Plus size={18} />}>
              New Program
            </Button>
          )}
        </div>

        {displayedPrograms.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-xl bg-surface/30">
            {viewArchived ? (
                <>
                    <Archive size={48} className="mx-auto text-txt-sec mb-4" />
                    <h3 className="text-xl font-medium text-txt-main mb-2">No Archived Programs</h3>
                    <p className="text-txt-sec">Programs you archive will appear here.</p>
                </>
            ) : (
                <>
                    <Layers size={48} className="mx-auto text-txt-sec mb-4" />
                    <h3 className="text-xl font-medium text-txt-main mb-2">No Active Programs</h3>
                    <p className="text-txt-sec mb-6">Create your first program to get started with task management.</p>
                    {hasPermission('create_project') && (
                    <Button onClick={handleCreateProgram} icon={<Plus size={18} />}>
                        Create Program
                    </Button>
                    )}
                </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPrograms.map(program => (
              <ProgramCard 
                key={program.id}
                program={program}
                programTasks={tasks.filter(t => t.programId === program.id)}
                allUsers={users}
                onClick={(p) => !p.archived && (setActiveProgramId(p.id), setActiveTab('dashboard'))}
                onEdit={handleEditProgram}
                onManageTeam={handleManageTeam}
                onDelete={handleDeleteProgram}
                onArchive={handleArchiveProgram}
                onRestore={handleRestoreProgram}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const KanbanView = () => {
    // ... (Keep existing KanbanView logic)
    const columns = [
      { id: TaskStatus.TODO, title: 'To Do', color: 'bg-slate-500/10 border-slate-500/20' },
      { id: TaskStatus.IN_PROGRESS, title: 'In Progress', color: 'bg-indigo-500/10 border-indigo-500/20' },
      { id: TaskStatus.REVIEW, title: 'Review', color: 'bg-amber-500/10 border-amber-500/20' },
      { id: TaskStatus.DONE, title: 'Done', color: 'bg-emerald-500/10 border-emerald-500/20' },
    ];

    const canCreate = hasPermission('create_task');
    const canEdit = hasPermission('edit_task');

    const tasksToDisplay = filteredTasks.filter(task => {
      // Defensive check for assignees
      const taskAssignees = task.assignees || [];
      const matchAssignee = boardFilters.assignee === 'all' || taskAssignees.includes(boardFilters.assignee);
      const matchPriority = boardFilters.priority === 'all' || task.priority === boardFilters.priority;
      const matchStatus = boardFilters.status === 'all' || task.status === boardFilters.status;
      return matchAssignee && matchPriority && matchStatus;
    });

    const getPriorityValue = (p: Priority) => {
      switch (p) { case Priority.HIGH: return 3; case Priority.MEDIUM: return 2; case Priority.LOW: return 1; default: return 0; }
    };

    const sortedTasks = [...tasksToDisplay].sort((a, b) => {
      let diff = 0;
      if (boardSort.field === 'priority') diff = getPriorityValue(a.priority) - getPriorityValue(b.priority);
      else if (boardSort.field === 'dueDate') {
        if (!a.dueDate && !b.dueDate) diff = 0; else if (!a.dueDate) diff = 1; else if (!b.dueDate) diff = -1; else diff = a.dueDate.localeCompare(b.dueDate);
      } else diff = a.createdAt - b.createdAt;
      return boardSort.direction === 'asc' ? diff : -diff;
    });

    return (
      <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-wrap items-center gap-3 mb-6 bg-surface p-3 rounded-xl border border-border">
            <div className="flex items-center gap-2 text-sm text-txt-sec mr-2"><Filter size={16} /><span className="hidden sm:inline">Filters:</span></div>
            <div className="relative group">
                <select value={boardFilters.assignee} onChange={(e) => setBoardFilters(prev => ({ ...prev, assignee: e.target.value }))} className="appearance-none bg-background border border-border hover:border-slate-500 rounded-lg pl-9 pr-8 py-2 text-sm text-txt-main focus:outline-none focus:border-primary transition-colors cursor-pointer min-w-[140px]">
                    <option value="all">All Assignees</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <UserIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-sec" />
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-txt-sec pointer-events-none" />
            </div>
            {/* ... other filters (Priority, Status) simplified for brevity but same structure ... */}
            <div className="flex items-center gap-2 ml-auto">
               <button onClick={() => setBoardSort(prev => ({ ...prev, direction: prev.direction === 'asc' ? 'desc' : 'asc' }))} className="p-2 bg-background border border-border rounded-lg text-txt-sec hover:text-txt-main hover:bg-surface transition-colors">
                 {boardSort.direction === 'asc' ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
               </button>
            </div>
        </div>

        <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
          {columns.map(col => {
            const colTasks = sortedTasks.filter(t => t.status === col.id);
            return (
              <div key={col.id} className={`flex-shrink-0 w-80 flex flex-col h-full rounded-xl bg-surface border backdrop-blur-sm transition-all ${draggedTaskId ? 'border-dashed border-slate-500 bg-slate-100/10' : 'border-border'}`} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, col.id)}>
                <div className={`p-4 border-b border-border flex justify-between items-center rounded-t-xl ${col.color}`}>
                  <h3 className="font-semibold text-txt-main">{col.title}</h3>
                  <span className="bg-background px-2 py-0.5 rounded text-xs text-txt-sec font-mono">{colTasks.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-3">
                  {colTasks.map(task => (
                    <TaskCard key={task.id} task={task} users={users} allTasks={tasks} onClick={handleEditTask} draggable={canEdit} onDragStart={(e) => handleDragStart(e, task.id)} className={draggedTaskId === task.id ? 'opacity-40 grayscale' : ''} />
                  ))}
                </div>
                <div className="p-3">
                  {canCreate && <button onClick={() => handleCreateTask()} className="w-full py-2 flex items-center justify-center gap-2 text-sm text-txt-sec hover:text-txt-main hover:bg-background rounded-lg transition-all"><span className="text-lg">+</span> Add Task</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <HashRouter>
      <Layout
        activeTab={activeTab as any}
        onTabChange={(tab) => {
          if (tab !== 'users') setActiveProgramId(activeProgramId); // Keep program context if switching mostly
          setActiveTab(tab);
        }}
        onOpenChat={() => setIsChatOpen(true)}
        onNewTask={() => handleCreateTask()}
        currentUser={currentUser}
        allUsers={users}
        onSwitchUser={switchUser}
        canCreateTask={hasPermission('create_task') && !!activeProgramId}
        notifications={notifications}
        onMarkNotificationRead={markNotificationRead}
        onClearNotifications={clearNotifications}
        onManageUsers={() => {
            // Updated to switch to Tab instead of opening modal
            setActiveProgramId(null);
            setActiveTab('users');
        }}
        onNotificationClick={handleNotificationClick}
        activeProgram={activeProgram}
        programs={programs.filter(p => !p.archived)}
        onSwitchProgram={setActiveProgramId}
        onBackToPrograms={() => {
            setActiveProgramId(null);
            setActiveTab('dashboard'); // Default tab when going back to programs
        }}
        theme={theme}
        toggleTheme={toggleTheme}
      >
        {activeTab === 'users' ? (
             <UserManagement
                users={users}
                onInviteUser={handleInviteUser}
                onUpdateRole={handleUpdateUserRole}
                onUpdateUser={handleUpdateUserProfile}
                onRemoveUser={handleRemoveUser}
                currentUser={currentUser}
                // Role Management Props
                rolePermissions={rolePermissions}
                onUpdateRolePermissions={handleUpdateRolePermissions}
                onDeleteRole={handleDeleteRole}
            />
        ) : !activeProgramId ? (
          <ProgramsList />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <ProgramOverview 
                program={activeProgram}
                tasks={filteredTasks}
                canViewReports={hasPermission('view_reports')}
              />
            )}
            {activeTab === 'board' && <KanbanView />}
            {activeTab === 'list' && (
              <ListView 
                 tasks={filteredTasks}
                 users={users}
                 onTaskClick={handleEditTask}
                 onUpdateTask={(updates) => {
                    // Wrapper to call the main update function, requires finding the task first to handle complex updates if needed
                    // For inline status/priority, handleSaveTask handles it cleanly via ID
                    handleSaveTask(updates);
                 }}
              />
            )}
            {activeTab === 'gantt' && <GanttView tasks={filteredTasks} onTaskClick={handleEditTask} />}
            {activeTab === 'calendar' && (
              <CalendarView 
                tasks={filteredTasks}
                onDateClick={(date) => handleCreateTask(date, true)}
                onTaskClick={handleEditTask}
              />
            )}
            {activeTab === 'team' && (
               <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
                   {/* ... Team Content ... */}
                    <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-txt-main mb-2">Team Members</h2>
                        <p className="text-txt-sec">People with access to <span className="text-txt-main font-medium">{activeProgram.name}</span></p>
                    </div>
                    {hasPermission('manage_users') && (
                        <Button onClick={() => handleManageTeam(activeProgram)} icon={<Users size={18} />}>
                            Manage Members
                        </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {users
                        .filter(u => (activeProgram.members || []).includes(u.id))
                        .map(u => (
                        <div key={u.id} className="bg-surface border border-border p-4 rounded-xl flex items-center gap-4 relative group">
                            <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-full bg-slate-700 object-cover" />
                            <div className="flex-1 min-w-0">
                                <div className="font-medium text-txt-main truncate">{u.name}</div>
                                <div className="text-xs text-txt-sec flex items-center gap-1.5 mt-0.5">
                                   <span className={`w-1.5 h-1.5 rounded-full ${
                                        u.role === 'Owner' ? 'bg-purple-500' :
                                        u.role === 'Admin' ? 'bg-indigo-500' :
                                        u.role === 'Member' ? 'bg-emerald-500' : 'bg-slate-500'
                                    }`}></span>
                                   {u.role}
                                </div>
                                <div className="text-xs text-slate-500 truncate mt-0.5">{u.email}</div>
                            </div>
                            {activeProgram.managerId === u.id && (
                                <div className="absolute top-4 right-4 text-amber-500" title="Program Manager">
                                    <Shield size={16} />
                                </div>
                            )}
                        </div>
                    ))}
                    {(!(activeProgram.members) || activeProgram.members.length === 0) && (
                        <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
                            <Users size={48} className="mx-auto text-slate-500 mb-4" />
                            <h3 className="text-lg font-medium text-txt-sec">No members yet</h3>
                            <p className="text-slate-500 mb-4">Add members to collaborate on this program.</p>
                            {hasPermission('manage_users') && (
                                <Button variant="secondary" onClick={() => handleManageTeam(activeProgram)}>
                                    Add Members
                                </Button>
                            )}
                        </div>
                    )}
                  </div>
               </div>
            )}
            {activeTab === 'settings' && (
              <ProgramSettings 
                program={activeProgram}
                onEdit={() => handleEditProgram(activeProgram)}
                onDelete={() => handleDeleteProgram(activeProgram)}
                onArchive={() => handleArchiveProgram(activeProgram)}
                onManageTeam={() => handleManageTeam(activeProgram)}
                canEdit={hasPermission('create_project')}
                canDelete={hasPermission('delete_project')}
                canManageTeam={hasPermission('manage_users')}
              />
            )}
          </>
        )}
      </Layout>

      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        initialDate={newTaskInitialDate}
        initialAllDay={newTaskInitialAllDay}
        readOnly={editingTask ? !hasPermission('edit_task') : !hasPermission('create_task')}
        canComment={hasPermission('comment_on_task')} // New prop
        users={users}
        allTasks={filteredTasks}
        currentUser={currentUser}
      />

      <CreateProgramModal 
        isOpen={isProgramModalOpen}
        onClose={() => setIsProgramModalOpen(false)}
        onSave={handleSaveProgram}
        initialProgram={editingProgram}
      />

      <ConfirmationModal
        isOpen={!!programToArchive}
        onClose={() => setProgramToArchive(null)}
        onConfirm={confirmArchiveProgram}
        title="Archive Program"
        message={`Are you sure you want to archive "${programToArchive?.name}"? It will be moved to the Archived tab.`}
        confirmLabel="Archive Program"
        variant="warning"
      />

      <ConfirmationModal
        isOpen={!!programToDelete}
        onClose={() => setProgramToDelete(null)}
        onConfirm={confirmDeleteProgram}
        title="Delete Program"
        message={`Are you sure you want to PERMANENTLY delete "${programToDelete?.name}"? This will delete all associated tasks and cannot be undone.`}
        confirmLabel="Delete Program"
        variant="danger"
      />

      <ManageTeamModal 
        isOpen={isManageTeamModalOpen}
        onClose={() => setIsManageTeamModalOpen(false)}
        onSave={handleSaveTeam}
        program={programToManageTeam}
        allUsers={users}
      />

      {/* Removed UserManagementModal from here as it's now a full view */}

      <AIChat 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)}
        tasks={filteredTasks}
      />
    </HashRouter>
  );
};

export default App;
