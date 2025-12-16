
export enum TaskStatus {
  TODO = 'Todo',
  IN_PROGRESS = 'In Progress',
  REVIEW = 'Review',
  DONE = 'Done',
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum TaskType {
  TASK = 'Task',
  EVENT = 'Event',
  MILESTONE = 'Milestone'
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: number;
}

export interface HistoryLog {
  id: string;
  action: 'created' | 'updated';
  field?: string;
  oldValue?: string;
  newValue?: string;
  userId: string;
  userName: string;
  timestamp: number;
}

export interface Program {
  id: string;
  name: string;
  description: string;
  color: string; 
  icon: string; 
  startDate: string;
  endDate: string;
  managerId: string;
  members?: string[]; // List of User IDs
  createdAt: number;
  archived?: boolean;
}

export interface Task {
  id: string;
  programId: string; // Links task to a specific program
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  type: TaskType;
  assignees: string[]; 
  startDate?: string;
  dueDate?: string;
  allDay?: boolean; 
  subtasks: Subtask[];
  comments: Comment[];
  tags: string[];
  dependencies: string[]; 
  createdAt: number;
  history: HistoryLog[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
}

export interface AIResponse {
  text?: string;
  subtasks?: string[];
  suggestedPriority?: Priority;
}

// --- Roles & Permissions ---

export type Role = string;

export type Permission = 
  | 'create_project' 
  | 'delete_project' 
  | 'create_task' 
  | 'edit_task' 
  | 'delete_task' 
  | 'view_reports' 
  | 'manage_users'
  | 'comment_on_task';

export interface NotificationPreferences {
  taskAssignment: boolean;
  dueDateReminders: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: Role;
  customPermissions?: Permission[]; 
  notificationPreferences: NotificationPreferences;
}

export interface Notification {
  id: string;
  userId: string; 
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  isRead: boolean;
  createdAt: number;
  relatedTaskId?: string;
}
