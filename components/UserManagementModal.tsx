
import React, { useState, useRef } from 'react';
import { User, Role } from '../types';
import { X, Search, Mail, Shield, User as UserIcon, Trash2, Plus, Check, Edit2, Camera } from 'lucide-react';
import { Button } from './Button';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  onInviteUser: (name: string, email: string, role: Role) => void;
  onUpdateRole: (userId: string, role: Role) => void;
  onUpdateUser: (userId: string, data: { name: string; avatar: string }) => void;
  onRemoveUser: (userId: string) => void;
  currentUser: User;
}

const ROLES: Role[] = ['Owner', 'Admin', 'Member', 'Viewer'];

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  users,
  onInviteUser,
  onUpdateRole,
  onUpdateUser,
  onRemoveUser,
  currentUser
}) => {
  const [view, setView] = useState<'list' | 'invite' | 'edit'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Invite form state
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('Member');

  // Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-surface w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50">
          <div>
             <h2 className="text-xl font-semibold text-white">
               {view === 'invite' ? 'Invite Users' : view === 'edit' ? 'Edit Profile' : 'User Management'}
             </h2>
             <p className="text-xs text-slate-400 mt-1">Manage access and roles for your organization.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {view === 'list' && (
            <>
                <div className="p-4 border-b border-slate-700 bg-slate-900/20 flex gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search users..." 
                        className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-primary outline-none"
                        />
                    </div>
                    <Button onClick={() => setView('invite')} icon={<Plus size={16} />}>
                        Invite User
                    </Button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                    {filteredUsers.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl group hover:border-slate-600 transition-colors">
                            <div className="flex items-center gap-4">
                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full bg-slate-700 object-cover" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-slate-200">{user.name}</h4>
                                        {user.id === currentUser.id && (
                                            <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/20">You</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-500">{user.email}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <select 
                                    value={user.role}
                                    onChange={(e) => onUpdateRole(user.id, e.target.value as Role)}
                                    className="bg-slate-900 border border-slate-700 text-xs text-slate-300 rounded-lg px-2 py-1.5 focus:border-primary outline-none"
                                    disabled={user.id === currentUser.id} 
                                >
                                    {ROLES.map(role => (
                                        <option key={role} value={role}>{role}</option>
                                    ))}
                                </select>
                                
                                <div className="flex items-center border-l border-slate-700 pl-3 gap-1">
                                    <button 
                                        onClick={() => startEdit(user)}
                                        className="text-slate-500 hover:text-white transition-colors p-2 hover:bg-slate-700/50 rounded-lg"
                                        title="Edit Profile"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    {user.id !== currentUser.id && (
                                        <button 
                                            onClick={() => onRemoveUser(user.id)}
                                            className="text-slate-500 hover:text-red-400 transition-colors p-2 hover:bg-red-500/10 rounded-lg"
                                            title="Remove User"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredUsers.length === 0 && (
                        <div className="text-center py-10 text-slate-500">
                            No users found.
                        </div>
                    )}
                </div>
            </>
        )}

        {view === 'invite' && (
            <div className="flex-1 p-8 flex flex-col items-center justify-center max-w-md mx-auto w-full animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <Mail size={32} className="text-primary" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">Invite New User</h3>
                <p className="text-center text-slate-400 text-sm mb-8">
                    Send an invitation to join your workspace. They will receive an email with instructions.
                </p>
                
                <div className="w-full space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Full Name</label>
                        <div className="relative">
                            <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="text"
                                value={inviteName}
                                onChange={(e) => setInviteName(e.target.value)}
                                placeholder="John Doe"
                                className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Email Address</label>
                        <div className="relative">
                            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="email"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                placeholder="john@example.com"
                                className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-primary outline-none"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Role</label>
                        <div className="relative">
                            <Shield size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <select 
                                value={inviteRole}
                                onChange={(e) => setInviteRole(e.target.value as Role)}
                                className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-primary outline-none appearance-none"
                            >
                                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                        <Button variant="ghost" className="flex-1" onClick={() => setView('list')}>Cancel</Button>
                        <Button className="flex-1" onClick={handleInvite} disabled={!inviteName || !inviteEmail}>Send Invitation</Button>
                    </div>
                </div>
            </div>
        )}

        {view === 'edit' && (
            <div className="flex-1 p-8 flex flex-col items-center justify-center max-w-md mx-auto w-full animate-in fade-in slide-in-from-right-4 duration-300">
                
                <div className="relative group mb-6">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-700 bg-slate-800">
                        <img src={editAvatar} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Camera size={24} className="text-white" />
                    </button>
                    <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleAvatarChange}
                    />
                </div>

                <h3 className="text-lg font-medium text-white mb-2">Edit Profile</h3>
                <p className="text-center text-slate-400 text-sm mb-8">
                    Update the user's personal details and avatar.
                </p>
                
                <div className="w-full space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Full Name</label>
                        <div className="relative">
                            <UserIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input 
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Full Name"
                                className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white focus:border-primary outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button variant="ghost" className="flex-1" onClick={() => setView('list')}>Cancel</Button>
                        <Button className="flex-1" onClick={handleSaveEdit} disabled={!editName}>Save Changes</Button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}
