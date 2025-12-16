
import React, { useState, useRef } from 'react';
import { User, Role, Permission } from '../types';
import { Search, Mail, Shield, User as UserIcon, Trash2, Plus, Check, X, Edit2, Camera, ArrowLeft, AlertCircle, Settings2, Save } from 'lucide-react';
import { Button } from './Button';
import { ConfirmationModal } from './ConfirmationModal';

interface UserManagementProps {
  users: User[];
  onInviteUser: (name: string, email: string, role: Role) => void;
  onUpdateRole: (userId: string, role: Role) => void;
  onUpdateUser: (userId: string, data: { name: string; avatar: string }) => void;
  onRemoveUser: (userId: string) => void;
  currentUser: User;
  // Role Management Props
  rolePermissions: Record<string, Permission[]>;
  onUpdateRolePermissions: (roleName: string, permissions: Permission[]) => void;
  onDeleteRole: (roleName: string) => void;
}

// Define which permissions we want to visualize in the matrix columns
const PERMISSION_COLUMNS: { key: Permission; label: string }[] = [
  { key: 'create_project', label: 'Create Program' },
  { key: 'delete_project', label: 'Delete Program' },
  { key: 'manage_users', label: 'Manage Users' },
  { key: 'create_task', label: 'Create Task' },
  { key: 'edit_task', label: 'Edit Task' },
  { key: 'delete_task', label: 'Delete Task' },
  { key: 'comment_on_task', label: 'Comment on task' },
];

export const UserManagement: React.FC<UserManagementProps> = ({
  users,
  onInviteUser,
  onUpdateRole,
  onUpdateUser,
  onRemoveUser,
  currentUser,
  rolePermissions,
  onUpdateRolePermissions,
  onDeleteRole
}) => {
  const [view, setView] = useState<'list' | 'invite' | 'edit' | 'roles'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  
  const roles = Object.keys(rolePermissions);

  // Invite form state
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('Member');

  // Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Role Management State
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [newRoleName, setNewRoleName] = useState('');
  const [isCreatingRole, setIsCreatingRole] = useState(false);
  const [tempPermissions, setTempPermissions] = useState<Permission[]>([]);
  
  // Confirmation & Feedback State
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleInvite = () => {
    if (inviteName && inviteEmail) {
      onInviteUser(inviteName, inviteEmail, inviteRole);
      setInviteName('');
      setInviteEmail('');
      setInviteRole('Member');
      setView('list');
    }
  };

  const startEdit = (user: User) => {
    setEditingId(user.id);
    setEditName(user.name);
    setEditAvatar(user.avatar);
    setView('edit');
  };

  const handleSaveEdit = () => {
    if (editingId && editName) {
      onUpdateUser(editingId, { name: editName, avatar: editAvatar });
      setEditingId(null);
      setView('list');
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Role Management Handlers ---
  const handleRoleSelect = (roleName: string) => {
    setSelectedRole(roleName);
    setIsCreatingRole(false);
    setTempPermissions([...rolePermissions[roleName]]);
    setShowSaveSuccess(false);
  };

  const handleStartCreateRole = () => {
    setSelectedRole(null);
    setIsCreatingRole(true);
    setNewRoleName('');
    setTempPermissions([]);
    setShowSaveSuccess(false);
  };

  const handleTogglePermission = (perm: Permission) => {
    setTempPermissions(prev => 
      prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
    );
    setShowSaveSuccess(false);
  };

  const handleSaveRole = () => {
    if (isCreatingRole) {
      if (!newRoleName.trim()) return;
      onUpdateRolePermissions(newRoleName, tempPermissions);
      setIsCreatingRole(false);
      setSelectedRole(newRoleName);
    } else if (selectedRole) {
      onUpdateRolePermissions(selectedRole, tempPermissions);
    }
    
    // Show success feedback
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const handleConfirmDeleteRole = () => {
    if (roleToDelete) {
        onDeleteRole(roleToDelete);
        if (selectedRole === roleToDelete) {
            setSelectedRole(null);
        }
        setRoleToDelete(null);
    }
  };

  // --- Invite View ---
  if (view === 'invite') {
    return (
      <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
         <div className="mb-8">
            <button 
                onClick={() => setView('list')} 
                className="flex items-center gap-2 text-txt-sec hover:text-txt-main mb-4 transition-colors"
            >
                <ArrowLeft size={16} /> Back to List
            </button>
            <h2 className="text-3xl font-bold text-txt-main">Invite New User</h2>
            <p className="text-txt-sec mt-2">Add a new member to your organization and assign their access level.</p>
         </div>

         <div className="bg-surface border border-border rounded-xl p-8 shadow-lg">
            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-txt-sec">Full Name</label>
                    <div className="relative">
                        <UserIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text"
                            value={inviteName}
                            onChange={(e) => setInviteName(e.target.value)}
                            placeholder="e.g. Jane Doe"
                            className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-3 text-txt-main focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-txt-sec">Email Address</label>
                    <div className="relative">
                        <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="email"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            placeholder="jane@company.com"
                            className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-3 text-txt-main focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-txt-sec">Role</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {roles.map(role => (
                            <div 
                                key={role}
                                onClick={() => setInviteRole(role)}
                                className={`cursor-pointer p-3 rounded-lg border flex items-center gap-3 transition-all ${
                                    inviteRole === role 
                                    ? 'bg-primary/10 border-primary shadow-sm' 
                                    : 'bg-background border-border hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                            >
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    inviteRole === role ? 'border-primary' : 'border-slate-400'
                                }`}>
                                    {inviteRole === role && <div className="w-2 h-2 rounded-full bg-primary" />}
                                </div>
                                <div>
                                    <p className={`text-sm font-medium ${inviteRole === role ? 'text-primary' : 'text-txt-sec'}`}>{role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="pt-4 flex gap-3">
                    <Button className="flex-1" onClick={handleInvite} disabled={!inviteName || !inviteEmail}>Send Invitation</Button>
                </div>
            </div>
         </div>
      </div>
    );
  }

  // --- Edit View ---
  if (view === 'edit') {
      return (
        <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="mb-8">
                <button 
                    onClick={() => setView('list')} 
                    className="flex items-center gap-2 text-txt-sec hover:text-txt-main mb-4 transition-colors"
                >
                    <ArrowLeft size={16} /> Back to List
                </button>
                <h2 className="text-3xl font-bold text-txt-main">Edit Profile</h2>
             </div>
             
             <div className="bg-surface border border-border rounded-xl p-8 shadow-lg flex flex-col items-center">
                <div className="relative group mb-8">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-xl">
                        <img src={editAvatar} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                    >
                        <Camera size={32} className="text-white" />
                    </button>
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleAvatarChange}
                    />
                </div>

                <div className="w-full space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-txt-sec">Full Name</label>
                        <input 
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-background border border-border rounded-lg px-4 py-3 text-txt-main focus:border-primary outline-none"
                        />
                    </div>
                    <Button className="w-full mt-4" onClick={handleSaveEdit}>Save Changes</Button>
                </div>
             </div>
        </div>
      );
  }

  // --- Roles View ---
  if (view === 'roles') {
    return (
      <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 h-[calc(100vh-140px)] flex flex-col">
         <div className="mb-6 flex items-center justify-between">
            <div>
                <button 
                    onClick={() => setView('list')} 
                    className="flex items-center gap-2 text-txt-sec hover:text-txt-main mb-2 transition-colors"
                >
                    <ArrowLeft size={16} /> Back to Users
                </button>
                <h2 className="text-2xl font-bold text-txt-main">Role Management</h2>
                <p className="text-txt-sec text-sm">Create and configure custom roles for your organization.</p>
            </div>
            <Button onClick={handleStartCreateRole} icon={<Plus size={16} />} variant={isCreatingRole ? 'primary' : 'secondary'}>
                Create New Role
            </Button>
         </div>

         <div className="flex-1 flex gap-6 overflow-hidden">
            {/* Roles Sidebar */}
            <div className="w-64 bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-border bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="font-semibold text-txt-main text-sm">Existing Roles</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {roles.map(role => (
                        <button
                            key={role}
                            onClick={() => handleRoleSelect(role)}
                            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-between group ${
                                selectedRole === role && !isCreatingRole
                                ? 'bg-primary/10 text-primary'
                                : 'text-txt-sec hover:bg-background hover:text-txt-main'
                            }`}
                        >
                            <span>{role}</span>
                            {selectedRole === role && !isCreatingRole && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                        </button>
                    ))}
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex-1 bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
                {(selectedRole || isCreatingRole) ? (
                    <>
                        <div className="p-6 border-b border-border bg-slate-50 dark:bg-slate-800/30 flex items-center justify-between">
                            <div className="flex-1 mr-6">
                                {isCreatingRole ? (
                                    <div>
                                        <label className="text-xs text-txt-sec uppercase font-bold tracking-wider mb-1 block">New Role Name</label>
                                        <input 
                                            type="text" 
                                            value={newRoleName}
                                            onChange={(e) => setNewRoleName(e.target.value)}
                                            placeholder="e.g. Project Lead"
                                            autoFocus
                                            className="w-full bg-background border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-txt-main focus:border-primary outline-none"
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <h3 className="text-xl font-bold text-txt-main">{selectedRole}</h3>
                                        <p className="text-xs text-txt-sec mt-1">Configure permissions for this role.</p>
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2">
                                {!isCreatingRole && selectedRole && !['Owner'].includes(selectedRole) && (
                                    <Button 
                                        variant="danger" 
                                        onClick={() => setRoleToDelete(selectedRole)}
                                        className="text-xs px-3 py-2 h-9"
                                    >
                                        <Trash2 size={14} className="mr-2" /> Delete
                                    </Button>
                                )}
                                <Button onClick={handleSaveRole} className="h-9 transition-all min-w-[140px]">
                                    {showSaveSuccess ? (
                                        <><Check size={14} className="mr-2" /> Saved!</>
                                    ) : (
                                        <><Save size={14} className="mr-2" /> Save Changes</>
                                    )}
                                </Button>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6">
                            <h4 className="text-sm font-semibold text-txt-main mb-4 flex items-center gap-2">
                                <Shield size={16} className="text-indigo-400" /> 
                                Permissions
                            </h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {PERMISSION_COLUMNS.map(perm => {
                                    const isEnabled = tempPermissions.includes(perm.key);
                                    return (
                                        <div 
                                            key={perm.key}
                                            onClick={() => handleTogglePermission(perm.key)}
                                            className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                                isEnabled 
                                                ? 'bg-indigo-500/10 border-indigo-500/50 shadow-sm' 
                                                : 'bg-background/50 border-border hover:border-slate-400'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <span className={`font-medium ${isEnabled ? 'text-indigo-500 dark:text-indigo-300' : 'text-txt-main'}`}>
                                                    {perm.label}
                                                </span>
                                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                                    isEnabled ? 'bg-indigo-500 border-indigo-500' : 'border-slate-400'
                                                }`}>
                                                    {isEnabled && <Check size={14} className="text-white" />}
                                                </div>
                                            </div>
                                            <p className="text-xs text-txt-sec leading-relaxed">
                                                Allows users with this role to {perm.label.toLowerCase()} across the organization.
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-txt-sec p-8">
                        <Settings2 size={48} className="mb-4 opacity-20" />
                        <p>Select a role to configure or create a new one.</p>
                    </div>
                )}
            </div>
         </div>

         <ConfirmationModal
            isOpen={!!roleToDelete}
            onClose={() => setRoleToDelete(null)}
            onConfirm={handleConfirmDeleteRole}
            title="Delete Role"
            message={`Are you sure you want to delete the role "${roleToDelete}"? Users currently assigned to this role will be reassigned to the 'Viewer' role.`}
            variant="danger"
            confirmLabel="Delete Role"
         />
      </div>
    );
  }

  // --- List View (Table) ---
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-bold text-txt-main">User Management</h2>
           <p className="text-txt-sec mt-1">Control access, manage roles, and view permissions for your team.</p>
        </div>
        <div className="flex gap-3">
             <Button variant="secondary" onClick={() => setView('roles')} icon={<Settings2 size={18} />}>
                Manage Roles
            </Button>
            <Button onClick={() => setView('invite')} icon={<Plus size={18} />}>
                Invite User
            </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-surface p-1 rounded-lg border border-border max-w-md">
         <Search size={18} className="text-slate-400 ml-2" />
         <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="bg-transparent border-none text-sm text-txt-main focus:ring-0 w-full placeholder-slate-400"
         />
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
         <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                 <thead>
                     <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-border text-xs text-txt-sec uppercase tracking-wider font-semibold">
                         <th className="p-4 min-w-[200px]">User</th>
                         <th className="p-4 min-w-[150px]">Role</th>
                         {PERMISSION_COLUMNS.map(col => (
                             <th key={col.key} className="p-4 text-center min-w-[100px] text-[10px] leading-tight">
                                 {col.label}
                             </th>
                         ))}
                         <th className="p-4 text-right">Actions</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-border">
                     {filteredUsers.map(user => {
                         // Check permissions for this user's role based on dynamic state
                         const userPermissions = rolePermissions[user.role] || [];
                         
                         return (
                             <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                 <td className="p-4">
                                     <div className="flex items-center gap-3">
                                         <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                                             <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                         </div>
                                         <div className="min-w-0">
                                             <div className="flex items-center gap-2">
                                                 <span className="font-medium text-txt-main truncate">{user.name}</span>
                                                 {user.id === currentUser.id && (
                                                     <span className="text-[10px] bg-indigo-500/20 text-indigo-500 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30">You</span>
                                                 )}
                                             </div>
                                             <div className="text-xs text-txt-sec truncate">{user.email}</div>
                                         </div>
                                     </div>
                                 </td>
                                 <td className="p-4">
                                     <div className="relative">
                                         <select 
                                             value={user.role}
                                             onChange={(e) => onUpdateRole(user.id, e.target.value as Role)}
                                             className="bg-background border border-border text-xs text-txt-main rounded-lg pl-3 pr-8 py-2 focus:border-primary outline-none appearance-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                             disabled={user.id === currentUser.id} 
                                         >
                                             {roles.map(role => (
                                                 <option key={role} value={role}>{role}</option>
                                             ))}
                                         </select>
                                         <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                             <Shield size={12} />
                                         </div>
                                     </div>
                                 </td>
                                 
                                 {/* Permission Matrix Cells */}
                                 {PERMISSION_COLUMNS.map(col => {
                                     const allowed = userPermissions.includes(col.key);
                                     return (
                                         <td key={col.key} className="p-4 text-center">
                                             {allowed ? (
                                                 <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-500">
                                                     <Check size={14} strokeWidth={3} />
                                                 </div>
                                             ) : (
                                                 <div className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600">
                                                     <X size={14} />
                                                 </div>
                                             )}
                                         </td>
                                     );
                                 })}

                                 <td className="p-4 text-right">
                                     <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                         <button 
                                             onClick={() => startEdit(user)}
                                             className="p-2 text-slate-400 hover:text-txt-main hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                             title="Edit Profile"
                                         >
                                             <Edit2 size={16} />
                                         </button>
                                         {user.id !== currentUser.id && (
                                             <button 
                                                 onClick={() => onRemoveUser(user.id)}
                                                 className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                                 title="Remove User"
                                             >
                                                 <Trash2 size={16} />
                                             </button>
                                         )}
                                     </div>
                                 </td>
                             </tr>
                         );
                     })}
                 </tbody>
             </table>
         </div>
      </div>
      
      <div className="flex gap-2 p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-lg text-sm text-indigo-500 dark:text-indigo-200">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p>
              <strong>Note:</strong> The "Create Program" permission is strictly limited to <strong>Owner</strong> roles by default. Customize roles carefully to ensure project structure integrity.
          </p>
      </div>
    </div>
  );
};
