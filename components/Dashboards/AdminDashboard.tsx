
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Icon } from '../Icon';

const data = [
  { name: 'Mon', messages: 400, activeUsers: 24 },
  { name: 'Tue', messages: 300, activeUsers: 13 },
  { name: 'Wed', messages: 200, activeUsers: 98 },
  { name: 'Thu', messages: 278, activeUsers: 39 },
  { name: 'Fri', messages: 189, activeUsers: 48 },
  { name: 'Sat', messages: 239, activeUsers: 38 },
  { name: 'Sun', messages: 349, activeUsers: 43 },
];

export const AdminDashboard: React.FC = () => {
  return (
    <div className="p-6 bg-slate-50 min-h-full overflow-y-auto pb-20">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">System Administrator Dashboard</h1>
        <div className="flex gap-2">
          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
            Server: Online
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: '1,284', icon: 'Users', color: 'bg-blue-500' },
          { label: 'Total Groups', value: '42', icon: 'Hash', color: 'bg-purple-500' },
          { label: 'Messages Today', value: '8,432', icon: 'MessageSquare', color: 'bg-green-500' },
          { label: 'Flagged Content', value: '12', icon: 'ShieldAlert', color: 'bg-red-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center">
            <div className={`${stat.color} p-3 rounded-lg mr-4`}>
              <Icon name={stat.icon as any} className="text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              <p className="text-xl font-bold text-slate-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold mb-4">Messages Activity (Weekly)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="messages" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold mb-4">User Growth Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="activeUsers" stroke="#8b5cf6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-semibold">Recent Security Logs</h3>
          <button className="text-xs text-blue-600 font-medium">View All Logs</button>
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Action</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[
              { time: '10:45 AM', user: 'Arjun S.', action: 'Login Success', status: 'Success' },
              { time: '10:42 AM', user: 'Unknown', action: 'Failed Login Attempt', status: 'Blocked' },
              { time: '10:30 AM', user: 'System', action: 'Daily Backup Completed', status: 'Success' },
              { time: '10:15 AM', user: 'Priya P.', action: 'Toxic Content Filtered', status: 'Flagged' },
            ].map((log, i) => (
              <tr key={i} className="text-sm">
                <td className="px-6 py-4 text-slate-500">{log.time}</td>
                <td className="px-6 py-4 font-medium text-slate-800">{log.user}</td>
                <td className="px-6 py-4 text-slate-600">{log.action}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    log.status === 'Success' ? 'bg-green-100 text-green-700' : 
                    log.status === 'Blocked' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
