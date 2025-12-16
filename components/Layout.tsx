
import React, { useState, useRef, useEffect } from 'react';
import { LayoutDashboard, KanbanSquare, Users, Settings, MessageSquare, Plus, Bell, ChevronDown, Check, Trash2, X, GanttChartSquare, CalendarDays, ArrowLeft, Layers, UserCog, Sun, Moon, LayoutList } from 'lucide-react';
import { Button } from './Button';
import { User, Notification, Program } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'dashboard' | 'board' | 'list' | 'team' | 'gantt' | 'calendar' | 'settings' | 'users';
  onTabChange: (tab: 'dashboard' | 'board' | 'list' | 'team' | 'gantt' | 'calendar' | 'settings' | 'users') => void;
  onOpenChat: () => void;
  onNewTask: () => void;
  currentUser: User;
  allUsers: User[];
  onSwitchUser: (userId: string) => void;
  canCreateTask: boolean;
  notifications: Notification[];
  onMarkNotificationRead: (id: string) => void;
  onClearNotifications: () => void;
  onManageUsers: () => void;
  onNotificationClick?: (notification: Notification) => void;
  // Program Context
  activeProgram?: Program | null;
  programs?: Program[];
  onSwitchProgram?: (programId: string) => void;
  onBackToPrograms?: () => void;
  // Theme
  theme?: 'light' | 'dark';
  toggleTheme?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  onTabChange,
  onOpenChat,
  onNewTask,
  currentUser,
  allUsers,
  onSwitchUser,
  canCreateTask,
  notifications,
  onMarkNotificationRead,
  onClearNotifications,
  onManageUsers,
  onNotificationClick,
  activeProgram,
  programs,
  onSwitchProgram,
  onBackToPrograms,
  theme,
  toggleTheme
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProgramDropdown, setShowProgramDropdown] = useState(false);
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const programDropdownRef = useRef<HTMLDivElement>(null);

  // Filter notifications to only show those for the current user
  const userNotifications = notifications.filter(n => n.userId === currentUser.id);
  const unreadCount = userNotifications.filter(n => !n.isRead).length;
  const readCount = userNotifications.filter(n => n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (programDropdownRef.current && !programDropdownRef.current.contains(event.target as Node)) {
        setShowProgramDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (timestamp: number) => {
    const minutes = Math.floor((Date.now() - timestamp) / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="flex h-screen bg-background text-txt-sec selection:bg-primary/30">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-surface flex flex-col flex-shrink-0 transition-colors duration-200">
        <div className="p-6">
          <div className="flex items-center gap-3 text-txt-main mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <span className="font-bold text-lg text-white">N</span>
            </div>
            <h1 className="font-bold text-xl tracking-tight truncate">NexusFlow</h1>
          </div>
          
          <nav className="space-y-1">
            <NavItem 
              active={activeTab !== 'users' && !activeProgram} 
              onClick={() => onBackToPrograms && onBackToPrograms()} 
              icon={<Layers size={20} />} 
              label="Programs" 
            />

            {activeProgram && activeTab !== 'users' && (
              <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="my-4 border-t border-border" />
                
                <div className="px-3 mb-4">
                  <p className="text-[10px] font-bold text-txt-sec uppercase tracking-wider mb-2">Current Program</p>
                  <div className="flex items-center gap-2 text-txt-main bg-background p-2 rounded-lg border border-border">
                     <span className="text-lg">{activeProgram.icon}</span>
                     <span className="text-sm font-semibold truncate">{activeProgram.name}</span>
                  </div>
                </div>

                {/* New Task Button (Program Specific) */}
                {canCreateTask ? (
                  <Button className="w-full justify-start mb-4" onClick={onNewTask} icon={<Plus size={18} />}>
                    New Task
                  </Button>
                ) : (
                  <div className="mb-4 p-2 bg-background rounded border border-border text-xs text-txt-sec text-center">
                    Read Only
                  </div>
                )}

                <div className="space-y-1">
                  <NavItem 
                    active={activeTab === 'dashboard'} 
                    onClick={() => onTabChange('dashboard')} 
                    icon={<LayoutDashboard size={20} />} 
                    label="Dashboard" 
                  />
                  <NavItem 
                    active={activeTab === 'board'} 
                    onClick={() => onTabChange('board')} 
                    icon={<KanbanSquare size={20} />} 
                    label="Board" 
                  />
                  <NavItem 
                    active={activeTab === 'list'} 
                    onClick={() => onTabChange('list')} 
                    icon={<LayoutList size={20} />} 
                    label="List View" 
                  />
                  <NavItem 
                    active={activeTab === 'gantt'} 
                    onClick={() => onTabChange('gantt')} 
                    icon={<GanttChartSquare size={20} />} 
                    label="Timeline" 
                  />
                  <NavItem 
                    active={activeTab === 'calendar'} 
                    onClick={() => onTabChange('calendar')} 
                    icon={<CalendarDays size={20} />} 
                    label="Calendar" 
                  />
                  <NavItem 
                    active={activeTab === 'team'} 
                    onClick={() => onTabChange('team')} 
                    icon={<Users size={20} />} 
                    label="Team" 
                  />
                  <NavItem 
                    active={activeTab === 'settings'} 
                    onClick={() => onTabChange('settings')} 
                    icon={<Settings size={20} />} 
                    label="Settings" 
                  />
                </div>
              </div>
            )}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-border">
           <NavItem 
              active={activeTab === 'users'} 
              onClick={onManageUsers} 
              icon={<UserCog size={20} />} 
              label="User Management" 
              className={`mb-2 ${activeTab === 'users' ? '' : 'text-txt-sec hover:text-txt-main'}`}
            />
           <NavItem 
              active={false} 
              onClick={onOpenChat} 
              icon={<MessageSquare size={20} className="text-accent" />} 
              label="AI Assistant" 
              className="mb-2"
            />
          
          {/* User Profile & Switcher for Demo */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden ring-2 ring-background shrink-0">
                <img src={currentUser.avatar} alt="User" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-txt-main truncate">{currentUser.name}</p>
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    currentUser.role === 'Owner' ? 'bg-purple-500' :
                    currentUser.role === 'Admin' ? 'bg-indigo-500' :
                    currentUser.role === 'Member' ? 'bg-emerald-500' : 'bg-slate-500'
                  }`}></span>
                  <p className="text-xs text-txt-sec truncate">{currentUser.role}</p>
                </div>
              </div>
              {toggleTheme && (
                <button 
                  onClick={toggleTheme} 
                  className="p-1.5 text-txt-sec hover:text-txt-main hover:bg-background rounded-md transition-colors"
                  title="Toggle Theme"
                >
                  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              )}
            </div>
            
            <div className="relative group">
               <select 
                value={currentUser.id}
                onChange={(e) => onSwitchUser(e.target.value)}
                className="w-full bg-background border border-border text-xs text-txt-sec rounded px-2 py-1.5 appearance-none cursor-pointer hover:border-slate-500 focus:outline-none focus:border-primary"
               >
                 {allUsers.map(u => (
                   <option key={u.id} value={u.id}>Switch to: {u.name} ({u.role})</option>
                 ))}
               </select>
               <ChevronDown size={14} className="absolute right-2 top-2 text-txt-sec pointer-events-none" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background relative transition-colors duration-200">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-4">
             {/* Breadcrumbs */}
             <div className="flex items-center text-sm">
                <button 
                  onClick={() => onBackToPrograms && onBackToPrograms()}
                  className={`flex items-center gap-1 hover:text-txt-main transition-colors ${!activeProgram && activeTab !== 'users' ? 'text-txt-main font-semibold cursor-default' : 'text-txt-sec'}`}
                  disabled={!activeProgram && activeTab !== 'users'}
                >
                  <Layers size={16} />
                  <span>Programs</span>
                </button>
                
                {activeTab === 'users' ? (
                  <>
                     <span className="mx-2 text-txt-sec">/</span>
                     <span className="text-txt-main font-semibold flex items-center gap-2">
                        <UserCog size={16} /> User Management
                     </span>
                  </>
                ) : activeProgram && (
                  <>
                    <span className="mx-2 text-txt-sec">/</span>
                    
                    {/* Program Switcher */}
                    <div className="relative" ref={programDropdownRef}>
                        <button 
                            onClick={() => setShowProgramDropdown(!showProgramDropdown)}
                            className="flex items-center gap-2 text-txt-main font-medium hover:text-primary transition-colors px-2 py-1 rounded-md hover:bg-surface"
                        >
                            <span>{activeProgram.icon}</span>
                            <span>{activeProgram.name}</span>
                            <ChevronDown size={14} className={`text-txt-sec transition-transform duration-200 ${showProgramDropdown ? 'rotate-180' : ''}`} />
                        </button>

                        {showProgramDropdown && (
                            <div className="absolute top-full left-0 mt-1 w-64 bg-surface border border-border rounded-xl shadow-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                                <div className="p-2 space-y-1">
                                    <div className="text-xs font-semibold text-txt-sec px-2 py-1 uppercase tracking-wider">Switch Program</div>
                                    {programs?.map(prog => (
                                        <button
                                            key={prog.id}
                                            onClick={() => {
                                                onSwitchProgram?.(prog.id);
                                                setShowProgramDropdown(false);
                                            }}
                                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                                                activeProgram.id === prog.id 
                                                    ? 'bg-primary/10 text-primary' 
                                                    : 'text-txt-main hover:bg-background'
                                            }`}
                                        >
                                            <span className="text-lg flex-shrink-0">{prog.icon}</span>
                                            <span className="truncate flex-1 text-left">{prog.name}</span>
                                            {activeProgram.id === prog.id && <Check size={14} className="ml-auto" />}
                                        </button>
                                    ))}
                                    <div className="border-t border-border my-1"></div>
                                    <button 
                                         onClick={() => {
                                             onBackToPrograms?.();
                                             setShowProgramDropdown(false);
                                         }}
                                         className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-txt-sec hover:text-txt-main hover:bg-background transition-colors"
                                    >
                                        <Layers size={16} />
                                        <span>View All Programs</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <span className="mx-2 text-txt-sec">/</span>
                    <span className="text-primary font-semibold capitalize">
                      {activeTab === 'gantt' ? 'Timeline' : activeTab === 'calendar' ? 'Calendar' : activeTab === 'list' ? 'List View' : activeTab.replace('-', ' ')}
                    </span>
                  </>
                )}
             </div>
          </div>
          <div className="flex items-center gap-4">
            
            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 transition-colors ${showNotifications ? 'text-txt-main bg-surface rounded-lg border border-border' : 'text-txt-sec hover:text-txt-main'}`}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-background flex items-center justify-center text-[8px] font-bold text-white">
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface border border-border rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                  <div className="p-4 border-b border-border flex items-center justify-between bg-background">
                    <h3 className="font-semibold text-txt-main text-sm">Notifications</h3>
                    {readCount > 0 && (
                      <button 
                        onClick={onClearNotifications} 
                        className="text-xs text-txt-sec hover:text-red-400 flex items-center gap-1 transition-colors"
                      >
                        Clear read
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-[400px] overflow-y-auto">
                    {userNotifications.length === 0 ? (
                      <div className="p-8 text-center text-txt-sec">
                        <Bell size={32} className="mx-auto mb-2 opacity-20" />
                        <p className="text-sm">No new notifications</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-border">
                        {userNotifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={() => {
                              // If parent provided handler, use it, otherwise fallback to mark read
                              if (onNotificationClick) {
                                onNotificationClick(n);
                                setShowNotifications(false);
                              } else {
                                onMarkNotificationRead(n.id);
                              }
                            }}
                            className={`p-4 hover:bg-background transition-colors relative group cursor-pointer ${!n.isRead ? 'bg-primary/5' : ''}`}
                          >
                            <div className="flex gap-3">
                              <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                                n.type === 'alert' ? 'bg-red-400' : 
                                n.type === 'warning' ? 'bg-amber-400' :
                                n.type === 'success' ? 'bg-emerald-400' : 'bg-primary'
                              }`} />
                              <div className="flex-1">
                                <p className={`text-sm ${!n.isRead ? 'text-txt-main font-medium' : 'text-txt-sec'}`}>
                                  {n.title}
                                </p>
                                <p className="text-xs text-txt-sec mt-1 leading-relaxed">{n.message}</p>
                                <span className="text-[10px] text-slate-400 mt-2 block">
                                  {formatTime(n.createdAt)}
                                </span>
                              </div>
                              {!n.isRead && (
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onMarkNotificationRead(n.id);
                                  }}
                                  className="text-primary hover:text-txt-main self-start"
                                  title="Mark as read"
                                >
                                  <Check size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label, className = '' }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      active 
        ? 'bg-primary/10 text-primary' 
        : 'text-txt-sec hover:text-txt-main hover:bg-background'
    } ${className}`}
  >
    {icon}
    <span>{label}</span>
    {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-lg shadow-primary/50" />}
  </button>
);
