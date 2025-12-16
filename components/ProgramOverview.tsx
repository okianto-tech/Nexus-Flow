
import React from 'react';
import { Program, Task, TaskStatus, Priority } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Activity, CheckCircle2, Clock, AlertCircle, Calendar as CalendarIcon, Timer } from 'lucide-react';

interface ProgramOverviewProps {
  program: Program;
  tasks: Task[];
  canViewReports?: boolean;
}

const StatCard = ({ title, value, icon, colorClass }: { title: string, value: string, icon: React.ReactNode, colorClass: string }) => (
  <div className="bg-surface border border-border rounded-xl p-6 flex items-center gap-4 shadow-sm hover:border-slate-400 dark:hover:border-slate-600 transition-all group">
    <div className={`p-3 rounded-lg bg-opacity-10 ${colorClass} group-hover:bg-opacity-20 transition-all`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-txt-sec font-medium">{title}</p>
      <p className="text-2xl font-bold text-txt-main mt-1">{value}</p>
    </div>
  </div>
);

export const ProgramOverview: React.FC<ProgramOverviewProps> = ({
  program,
  tasks,
  canViewReports = true
}) => {
  const safeTasks = tasks || [];
  const total = safeTasks.length;
  const completed = safeTasks.filter(t => t.status === TaskStatus.DONE).length;
  const progress = safeTasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const statusData = [
    { name: 'Done', value: completed, color: '#10b981' }, 
    { name: 'In Progress', value: progress, color: '#6366f1' }, 
    { name: 'To Do', value: safeTasks.filter(t => t.status === TaskStatus.TODO).length, color: '#64748b' }, 
    { name: 'Review', value: safeTasks.filter(t => t.status === TaskStatus.REVIEW).length, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  const priorityData = [
    { name: 'High', count: safeTasks.filter(t => t.priority === Priority.HIGH).length },
    { name: 'Medium', count: safeTasks.filter(t => t.priority === Priority.MEDIUM).length },
    { name: 'Low', count: safeTasks.filter(t => t.priority === Priority.LOW).length },
  ];

  // Timeline Calculations
  const startDate = new Date(program.startDate);
  const endDate = new Date(program.endDate);
  const now = new Date();
  
  const totalDuration = endDate.getTime() - startDate.getTime();
  const elapsed = now.getTime() - startDate.getTime();
  const timeProgress = totalDuration > 0 ? Math.min(100, Math.max(0, (elapsed / totalDuration) * 100)) : 0;
  
  const daysRemaining = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-7xl mx-auto">
      
      {/* Header Section */}
      <div className="bg-surface border border-border rounded-2xl p-8 relative overflow-hidden shadow-lg">
        <div 
          className="absolute top-0 left-0 w-1.5 h-full" 
          style={{ backgroundColor: program.color }} 
        />
        {/* Background Decorative Element */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-start justify-between gap-8">
           <div className="flex-1 w-full">
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-border flex items-center justify-center text-4xl shadow-inner">
                    {program.icon}
                 </div>
                 <div>
                    <h1 className="text-3xl font-bold text-txt-main tracking-tight">{program.name}</h1>
                    <div className="flex items-center gap-3 mt-2 text-txt-sec text-sm">
                       <span className="flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-md border border-border">
                          <CalendarIcon size={14} />
                          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                       </span>
                    </div>
                 </div>
              </div>
              <p className="text-txt-sec text-lg leading-relaxed mb-8 w-full">
                {program.description}
              </p>

              {/* Visual Timeline Bar */}
              <div className="w-full bg-background/50 p-5 rounded-xl border border-border backdrop-blur-md">
                 <div className="flex items-center justify-between mb-3 text-sm">
                    <div className="flex items-center gap-2 text-txt-sec font-medium">
                        <Timer size={16} className="text-primary" />
                        <span>Program Timeline</span>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${daysRemaining < 0 ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                        {daysRemaining < 0 ? `${Math.abs(daysRemaining)} days overdue` : `${daysRemaining} days remaining`}
                    </span>
                 </div>
                 
                 <div className="relative h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner border border-border">
                    <div 
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                        style={{ width: `${timeProgress}%` }}
                    />
                 </div>
                 
                 <div className="flex justify-between mt-2 text-[10px] text-txt-sec font-mono uppercase tracking-wide">
                    <span>{startDate.toLocaleDateString()}</span>
                    <span className="text-txt-main">{Math.round(timeProgress)}% Complete</span>
                    <span>{endDate.toLocaleDateString()}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
            title="Total Tasks" 
            value={total.toString()} 
            icon={<Activity size={24} className="text-indigo-400" />} 
            colorClass="bg-indigo-500"
        />
        <StatCard 
            title="Completion Rate" 
            value={`${completionRate}%`} 
            icon={<CheckCircle2 size={24} className="text-emerald-400" />} 
            colorClass="bg-emerald-500"
        />
        <StatCard 
            title="In Progress" 
            value={progress.toString()} 
            icon={<Clock size={24} className="text-amber-400" />} 
            colorClass="bg-amber-500"
        />
        <StatCard 
            title="High Priority" 
            value={priorityData[0].count.toString()} 
            icon={<AlertCircle size={24} className="text-red-400" />} 
            colorClass="bg-red-500"
        />
      </div>

      {/* Charts Section */}
      {canViewReports ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Distribution Chart */}
           <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-lg font-semibold text-txt-main">Task Status</h3>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie 
                        data={statusData} 
                        cx="50%" 
                        cy="50%" 
                        innerRadius={80} 
                        outerRadius={110} 
                        paddingAngle={5} 
                        dataKey="value" 
                        stroke="none"
                    >
                      {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip 
                        contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: '12px', color: 'var(--text-main)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                        itemStyle={{ color: 'var(--text-main)' }} 
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
           </div>

           {/* Priority Chart */}
           <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-lg font-semibold text-txt-main">Workload by Priority</h3>
              </div>
              <div className="h-[300px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priorityData} layout="vertical" margin={{ left: 0, right: 20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" width={60} tickLine={false} axisLine={false} />
                    <Tooltip 
                        cursor={{fill: 'var(--bg-background)', opacity: 0.5}} 
                        contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: '12px', color: 'var(--text-main)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                        itemStyle={{ color: 'var(--text-main)' }} 
                    />
                    <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} barSize={40}>
                         {priorityData.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={index === 0 ? '#f87171' : index === 1 ? '#fbbf24' : '#34d399'} />
                         ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      ) : (
          <div className="p-12 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center text-txt-sec bg-background/50">
            <AlertCircle size={48} className="mb-4 text-slate-400 opacity-50" />
            <p>Reporting visuals are restricted.</p>
          </div>
      )}

      {/* Recent Activity */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border">
           <h3 className="text-lg font-semibold text-txt-main">Recent Activity</h3>
        </div>
        <div className="p-0">
           {safeTasks.slice(0, 5).map((task) => (
             <div key={task.id} className="flex items-center justify-between p-4 border-b border-border hover:bg-background transition-colors last:border-0">
               <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${task.status === TaskStatus.DONE ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  <span className="text-sm text-txt-main font-medium">{task.title}</span>
               </div>
               <span className="text-xs text-txt-sec">{new Date(task.createdAt).toLocaleDateString()}</span>
             </div>
           ))}
           {safeTasks.length === 0 && (
              <div className="p-8 text-center text-txt-sec">No recent activity</div>
           )}
        </div>
      </div>
    </div>
  );
};
