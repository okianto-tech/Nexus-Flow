
import React, { useState, useEffect } from 'react';
import { Program } from '../types';
import { X, Calendar, Type, Palette, Smile } from 'lucide-react';
import { Button } from './Button';

interface CreateProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (program: Partial<Program>) => void;
  initialProgram?: Program | null;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const ICONS = ['🚀', '📢', '💻', '🎨', '📈', '🌐', '📱', '🔐', '🛒', '⚡'];

export const CreateProgramModal: React.FC<CreateProgramModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialProgram
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [icon, setIcon] = useState(ICONS[0]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (initialProgram) {
      setName(initialProgram.name);
      setDescription(initialProgram.description);
      setColor(initialProgram.color);
      setIcon(initialProgram.icon);
      setStartDate(initialProgram.startDate);
      setEndDate(initialProgram.endDate);
    } else {
      resetForm();
    }
  }, [initialProgram, isOpen]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setColor(COLORS[0]);
    setIcon(ICONS[0]);
    
    // Default dates: Today to 3 months from now
    const today = new Date();
    const threeMonths = new Date();
    threeMonths.setMonth(today.getMonth() + 3);
    
    setStartDate(today.toISOString().split('T')[0]);
    setEndDate(threeMonths.toISOString().split('T')[0]);
  };

  const handleSave = () => {
    if (!name || !startDate || !endDate) return;

    onSave({
      id: initialProgram?.id,
      name,
      description,
      color,
      icon,
      startDate,
      endDate,
      managerId: initialProgram?.managerId || 'u1', // Default to current user in real app
      createdAt: initialProgram?.createdAt || Date.now()
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50">
          <h2 className="text-xl font-semibold text-white">
            {initialProgram ? 'Edit Program' : 'New Program'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 p-6 space-y-5 overflow-y-auto">
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Program Name</label>
            <div className="relative">
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Q1 Growth Initiative"
                className="w-full bg-background border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
              <Type size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Icon</label>
                <div className="flex gap-2 flex-wrap bg-background p-2 rounded-lg border border-slate-700">
                   {ICONS.slice(0, 5).map(i => (
                     <button
                       key={i}
                       onClick={() => setIcon(i)}
                       className={`w-8 h-8 flex items-center justify-center rounded transition-all ${icon === i ? 'bg-slate-700 ring-2 ring-primary' : 'hover:bg-slate-800'}`}
                     >
                       {i}
                     </button>
                   ))}
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Theme Color</label>
                <div className="flex gap-2 flex-wrap bg-background p-2 rounded-lg border border-slate-700 h-[58px] items-center">
                   {COLORS.slice(0, 5).map(c => (
                     <button
                       key={c}
                       onClick={() => setColor(c)}
                       className={`w-6 h-6 rounded-full transition-all ${color === c ? 'ring-2 ring-white scale-110' : 'hover:scale-110'}`}
                       style={{ backgroundColor: c }}
                     />
                   ))}
                </div>
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Start Date</label>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:border-primary outline-none [color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">End Date</label>
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-background border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:border-primary outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Description</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What is the goal of this program?"
              className="w-full bg-background border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none"
            />
          </div>

        </div>

        <div className="p-6 border-t border-slate-700 bg-slate-800/50 flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!name}>
            {initialProgram ? 'Save Changes' : 'Create Program'}
          </Button>
        </div>

      </div>
    </div>
  );
};
