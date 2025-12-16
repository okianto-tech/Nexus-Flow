
import { Task, TaskStatus, Priority, Role, Permission, User, TaskType, Program } from './types';

export const INITIAL_PROGRAMS: Program[] = [
  {
    id: 'prog-1',
    name: 'Product Launch 2024',
    description: 'Core product release cycle including design system overhaul and payments integration.',
    color: '#6366f1', // Indigo
    icon: '🚀',
    startDate: '2023-10-01',
    endDate: '2023-12-31',
    managerId: 'u1',
    members: ['u1', 'u2', 'u3'],
    createdAt: Date.now() - 20000000
  },
  {
    id: 'prog-2',
    name: 'Marketing Campaigns',
    description: 'Q4 growth initiatives, social media strategy, and landing page optimization.',
    color: '#ec4899', // Pink
    icon: '📢',
    startDate: '2023-11-01',
    endDate: '2024-01-31',
    managerId: 'u3',
    members: ['u1', 'u3', 'u4'],
    createdAt: Date.now() - 10000000
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    programId: 'prog-1',
    title: 'Design System Documentation',
    description: 'Create comprehensive documentation for the new design system including color palettes, typography, and component usage.',
    status: TaskStatus.IN_PROGRESS,
    priority: Priority.HIGH,
    type: TaskType.TASK,
    assignees: ['u1', 'u3'], 
    startDate: '2023-11-10',
    dueDate: '2023-11-15',
    subtasks: [
      { id: '1-1', title: 'Audit existing components', completed: true },
      { id: '1-2', title: 'Define color tokens', completed: true },
      { id: '1-3', title: 'Write usage guidelines', completed: false }
    ],
    comments: [],
    tags: ['Design', 'Docs'],
    dependencies: [],
    createdAt: Date.now() - 10000000,
    history: [
      {
        id: 'h1',
        action: 'created',
        userId: 'u1',
        userName: 'Alex Designer',
        timestamp: Date.now() - 10000000,
        newValue: 'Task created'
      }
    ]
  },
  {
    id: '2',
    programId: 'prog-1',
    title: 'Integrate Stripe Payments',
    description: 'Set up Stripe subscription plans and integrate the checkout flow into the pricing page.',
    status: TaskStatus.TODO,
    priority: Priority.HIGH,
    type: TaskType.TASK,
    assignees: ['u2'],
    startDate: '2023-11-18',
    dueDate: '2023-11-20',
    subtasks: [
      { id: '2-1', title: 'Setup Stripe webhook', completed: false },
      { id: '2-2', title: 'Create pricing UI', completed: false }
    ],
    comments: [],
    tags: ['Backend', 'Finance'],
    dependencies: ['1'], 
    createdAt: Date.now() - 5000000,
    history: [
       {
        id: 'h2',
        action: 'created',
        userId: 'u1',
        userName: 'Alex Designer',
        timestamp: Date.now() - 5000000,
        newValue: 'Task created'
      }
    ]
  },
  {
    id: '3',
    programId: 'prog-2',
    title: 'Q4 Marketing Strategy',
    description: 'Develop a marketing plan for Q4 focusing on user retention and feature adoption.',
    status: TaskStatus.REVIEW,
    priority: Priority.MEDIUM,
    type: TaskType.TASK,
    assignees: [],
    startDate: '2023-11-01',
    dueDate: '2023-11-30',
    subtasks: [],
    comments: [],
    tags: ['Marketing'],
    dependencies: [],
    createdAt: Date.now() - 2000000,
    history: []
  },
  {
    id: '4',
    programId: 'prog-2',
    title: 'Update Landing Page Hero',
    description: 'Refresh the main hero section with new copy and a product screenshot.',
    status: TaskStatus.DONE,
    priority: Priority.LOW,
    type: TaskType.TASK,
    assignees: ['u1', 'u2', 'u3'],
    startDate: '2023-10-25',
    dueDate: '2023-10-28',
    subtasks: [
      { id: '4-1', title: 'Draft copy', completed: true },
      { id: '4-2', title: 'Create assets', completed: true },
      { id: '4-3', title: 'Deploy changes', completed: true }
    ],
    comments: [],
    tags: ['Frontend', 'Marketing'],
    dependencies: [],
    createdAt: Date.now() - 15000000,
    history: []
  },
  {
    id: '5',
    programId: 'prog-1',
    title: 'Team Sync & Planning',
    description: 'Weekly team sync to discuss progress and blockers.',
    status: TaskStatus.TODO,
    priority: Priority.MEDIUM,
    type: TaskType.EVENT,
    assignees: ['u1', 'u2', 'u3', 'u4'],
    startDate: new Date().toISOString().split('T')[0],
    dueDate: new Date().toISOString().split('T')[0],
    subtasks: [],
    comments: [],
    tags: ['Meeting'],
    dependencies: [],
    createdAt: Date.now(),
    history: []
  }
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Owner: ['create_project', 'delete_project', 'create_task', 'edit_task', 'delete_task', 'view_reports', 'manage_users', 'comment_on_task'],
  Admin: ['create_task', 'edit_task', 'delete_task', 'view_reports', 'manage_users', 'comment_on_task'],
  Member: ['create_task', 'edit_task', 'view_reports', 'comment_on_task'],
  Viewer: ['view_reports'] 
};

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alex Designer',
    email: 'alex@nexus.ai',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d',
    role: 'Owner',
    notificationPreferences: { taskAssignment: true, dueDateReminders: true }
  },
  {
    id: 'u2',
    name: 'Sam Developer',
    email: 'sam@nexus.ai',
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
    role: 'Admin',
    notificationPreferences: { taskAssignment: true, dueDateReminders: true }
  },
  {
    id: 'u3',
    name: 'Jordan Marketer',
    email: 'jordan@nexus.ai',
    avatar: 'https://i.pravatar.cc/150?u=a04258114e29026302d',
    role: 'Member',
    notificationPreferences: { taskAssignment: true, dueDateReminders: true }
  },
  {
    id: 'u4',
    name: 'Casey Client',
    email: 'casey@client.com',
    avatar: 'https://i.pravatar.cc/150?u=a04258114e29026708c',
    role: 'Viewer',
    notificationPreferences: { taskAssignment: true, dueDateReminders: true }
  }
];
