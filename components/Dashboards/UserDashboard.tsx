
import React from 'react';
import { User } from '../../types';
import { Icon } from '../Icon';

interface UserDashboardProps {
  user: User;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  return (
    <div className="p-6 bg-white min-h-full">
      <div className="flex items-center gap-4 mb-8">
        <img src={user.avatar} alt={user.name} className="w-16 h-16 rounded-full border-4 border-blue-100" />
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome back, {user.name}!</h1>
          <p className="text-slate-500">Here's your activity overview for today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <Icon name="MessageCircle" className="opacity-80" />
            <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">TODAY</span>
          </div>
          <p className="text-3xl font-bold mb-1">128</p>
          <p className="text-sm opacity-80">Messages Sent</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <Icon name="Users" className="opacity-80" />
            <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">ACTIVE</span>
          </div>
          <p className="text-3xl font-bold mb-1">8</p>
          <p className="text-sm opacity-80">Ongoing Chats</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <Icon name="FileText" className="opacity-80" />
            <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">TOTAL</span>
          </div>
          <p className="text-3xl font-bold mb-1">2.4 GB</p>
          <p className="text-sm opacity-80">Files Shared</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Icon name="Clock" className="text-blue-500" /> Recent Activity
          </h3>
          <div className="space-y-4">
            {[
              { action: 'Joined "Final Year Project" group', time: '2h ago', icon: 'UserPlus', color: 'text-green-500' },
              { action: 'Sent presentation slides to Dr. Vikram', time: '5h ago', icon: 'FileUp', color: 'text-blue-500' },
              { action: 'Updated profile picture', time: '1d ago', icon: 'Camera', color: 'text-purple-500' },
              { action: 'Voice call with Priya (12 mins)', time: '2d ago', icon: 'Phone', color: 'text-orange-500' },
            ].map((activity, i) => (
              <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                <div className={`p-2 rounded-full bg-slate-100 ${activity.color}`}>
                  <Icon name={activity.icon as any} size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{activity.action}</p>
                  <p className="text-xs text-slate-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Icon name="BarChart3" className="text-purple-500" /> Interaction Heatmap
          </h3>
          <div className="bg-slate-50 h-48 rounded-xl border border-dashed border-slate-300 flex items-center justify-center">
            <div className="text-center p-6">
              <Icon name="Activity" size={32} className="text-slate-400 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Visualization of your most active chat hours would appear here in production.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
