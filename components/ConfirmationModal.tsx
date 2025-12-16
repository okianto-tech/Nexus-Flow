import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { Button } from './Button';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-surface w-full max-w-md rounded-xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
               <div className={`p-2 rounded-lg ${
                 variant === 'danger' ? 'bg-red-500/10 text-red-500' : 
                 variant === 'warning' ? 'bg-amber-500/10 text-amber-500' : 
                 'bg-indigo-500/10 text-indigo-500'
               }`}>
                 <AlertTriangle size={24} />
               </div>
               <h2 className="text-xl font-semibold text-white">{title}</h2>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <p className="text-slate-300 leading-relaxed mb-6">
            {message}
          </p>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>
              {cancelLabel}
            </Button>
            <Button 
              variant={variant === 'danger' ? 'danger' : 'primary'} 
              className={variant === 'warning' ? '!bg-amber-600 hover:!bg-amber-700 text-white shadow-lg shadow-amber-500/20' : ''}
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
