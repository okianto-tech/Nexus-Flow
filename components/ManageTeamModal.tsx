
import React, { useState, useEffect } from 'react';
import { User, Program } from '../types';
import { X, Search, Check, Shield } from 'lucide-react';
import { Button } from './Button';

interface ManageTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (programId: string, memberIds: string[]) => void;
  program: Program | null;
  allUsers: User[];
}

export const ManageTeamModal: React.FC<ManageTeamModalProps> = ({
  isOpen,
  onClose,
  onSave,
  program,
  allUsers
}) => {
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (program && isOpen) {
      setSelectedMembers(program.members || []);
      setSearchQuery('');
    }
  }, [program, isOpen]);

  const toggleMember = (userId: string) => {
    setSelectedMembers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId) 
        : [...prev, userId]
    );
  };

  const handleSave = () => {
    if (program) {
      onSave(program.id, selectedMembers);
      onClose();
    }
  };

  const filteredUsers = allUsers.filter(user => 
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen || !program) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200 h-[600px]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50">
          <div>
             <h2 className="text-xl font-semibold text-white">Manage Team</h2>
             <p className="text-xs text-slate-400 mt-1">Add or remove members from <span className="text-white font-medium">{program.name}</span></p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-700 bg-slate-900/20">
            <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..." 
                  className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-primary outline-none"
                />
            </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-2">
            <div className="space-y-1">
                {filteredUsers.map(user => {
                    const isSelected = selectedMembers.includes(user.id);
                    const isManager = program.managerId === user.id;

                    return (
                        <div 
                            key={user.id} 
                            onClick={() => toggleMember(user.id)}
                            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${isSelected ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-transparent border-transparent hover:bg-slate-800'}`}
                        >
                            <div className="relative">
                                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover bg-slate-700" />
                                {isManager && (
                                    <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white p-0.5 rounded-full ring-2 ring-surface" title="Program Manager">
                                        <Shield size={10} fill="currentColor" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h4 className={`text-sm font-medium ${isSelected ? 'text-indigo-200' : 'text-slate-200'}`}>{user.name}</h4>
                                <p className="text-xs text-slate-500">{user.email}</p>
                            </div>
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${isSelected ? 'bg-primary border-primary text-white' : 'border-slate-600 text-transparent'}`}>
                                <Check size={12} strokeWidth={3} />
                            </div>
                        </div>
                    );
                })}
                {filteredUsers.length === 0 && (
                    <div className="text-center py-10 text-slate-500 text-sm">
                        No users found.
                    </div>
                )}
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-between items-center">
          <div className="text-xs text-slate-400">
             <span className="font-bold text-white">{selectedMembers.length}</span> members selected
          </div>
          <div className="flex gap-3">
             <Button variant="ghost" onClick={onClose}>Cancel</Button>
             <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
};
