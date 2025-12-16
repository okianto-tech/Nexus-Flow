
import React from 'react';
import { Program } from '../types';
import { Button } from './Button';
import { Edit, Trash, Archive, Users, ShieldAlert } from 'lucide-react';

interface ProgramSettingsProps {
  program: Program;
  onEdit: () => void;
  onDelete: () => void;
  onArchive: () => void;
  onManageTeam: () => void;
  canEdit: boolean;
  canDelete: boolean;
  canManageTeam: boolean;
}

export const ProgramSettings: React.FC<ProgramSettingsProps> = ({
  program,
  onEdit,
  onDelete,
  onArchive,
  onManageTeam,
  canEdit,
  canDelete,
  canManageTeam
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold text-txt-main mb-2">Program Settings</h2>
        <p className="text-txt-sec">Manage configuration and danger zone actions for {program.name}.</p>
      </div>

      {/* General Settings Card */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border bg-slate-50 dark:bg-slate-800/50">
          <h3 className="text-lg font-medium text-txt-main">General Settings</h3>
        </div>
        <div className="p-6 space-y-6">
           <div className="flex items-start gap-6">
              <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 border border-border flex items-center justify-center text-4xl shrink-0 shadow-inner">
                 {program.icon}
              </div>
              <div>
                 <h4 className="text-lg font-medium text-txt-main">{program.name}</h4>
                 <p className="text-txt-sec mt-1 max-w-2xl">{program.description}</p>
                 <div className="flex items-center gap-4 mt-4 text-sm text-slate-500">
                    <span>Start: {new Date(program.startDate).toLocaleDateString()}</span>
                    <span>End: {new Date(program.endDate).toLocaleDateString()}</span>
                 </div>
              </div>
           </div>

           <div className="pt-6 border-t border-border flex flex-wrap gap-4">
              {canEdit && (
                <Button onClick={onEdit} icon={<Edit size={16} />} variant="secondary">
                  Edit Details
                </Button>
              )}
              {canManageTeam && (
                <Button onClick={onManageTeam} icon={<Users size={16} />} variant="secondary">
                  Manage Team
                </Button>
              )}
           </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-500/20 rounded-xl overflow-hidden bg-red-500/5 shadow-sm">
        <div className="p-6 border-b border-red-500/20 bg-red-500/10 flex items-center gap-2">
          <ShieldAlert className="text-red-500" size={20} />
          <h3 className="text-lg font-medium text-red-900 dark:text-red-100">Danger Zone</h3>
        </div>
        <div className="p-6 space-y-6">
          
          <div className="flex items-center justify-between pb-6 border-b border-red-500/10 last:border-0 last:pb-0">
             <div>
                <h4 className="text-base font-medium text-txt-main">Archive Program</h4>
                <p className="text-sm text-txt-sec mt-1">Hide this program from your active dashboard. It can be restored later.</p>
             </div>
             {canDelete && (
                <Button onClick={onArchive} variant="secondary" className="border-red-500/20 text-red-500 hover:bg-red-500/10 hover:text-red-600">
                   <Archive size={16} className="mr-2" /> Archive
                </Button>
             )}
          </div>

          <div className="flex items-center justify-between">
             <div>
                <h4 className="text-base font-medium text-txt-main">Delete Program</h4>
                <p className="text-sm text-txt-sec mt-1">Permanently remove this program and all its associated tasks. This action cannot be undone.</p>
             </div>
             {canDelete && (
                <Button onClick={onDelete} variant="danger">
                   <Trash size={16} className="mr-2" /> Delete Program
                </Button>
             )}
          </div>

        </div>
      </div>
    </div>
  );
};
