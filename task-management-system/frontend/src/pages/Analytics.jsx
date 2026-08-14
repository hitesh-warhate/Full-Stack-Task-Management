import { useEffect } from 'react';
import { useAnalytics } from '../hooks/useAnalytics';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { Activity, AlertCircle, CheckCircle2, ListTodo } from 'lucide-react';

const Analytics = () => {
  const { data, loading, fetchAnalytics, error } = useAnalytics();

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (loading || !data) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-6 text-red-500">
        Error loading analytics: {error}
      </div>
    );
  }

  // Format completions over time
  const lineData = data.completionsOverTime.map(item => ({
    date: format(new Date(item.date), 'MMM d'),
    completed: parseInt(item.count)
  }));

  // Format Status Breakdown
  const statusColors = {
    'pending': '#f59e0b', // amber-500
    'in-progress': '#3b82f6', // blue-500
    'completed': '#10b981' // emerald-500
  };
  const pieData = data.statusBreakdown.map(item => ({
    name: item.status.charAt(0).toUpperCase() + item.status.slice(1).replace('-', ' '),
    value: parseInt(item.count),
    color: statusColors[item.status] || '#cbd5e1'
  }));

  // Format Priority Breakdown
  const priorityColors = {
    'low': '#10b981', // emerald-500
    'medium': '#f59e0b', // amber-500
    'high': '#ef4444' // red-500
  };
  const barData = data.priorityBreakdown.map(item => ({
    name: item.priority.charAt(0).toUpperCase() + item.priority.slice(1),
    count: parseInt(item.count),
    fill: priorityColors[item.priority] || '#cbd5e1'
  }));

  // Calculate totals for quick stats
  const totalTasks = pieData.reduce((acc, curr) => acc + curr.value, 0);
  const completedTasks = pieData.find(d => d.name === 'Completed')?.value || 0;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Productivity Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your progress and task distribution over time.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-blue-500 mb-2">
            <ListTodo size={20} />
            <span className="font-medium text-gray-600 dark:text-gray-400">Total Tasks</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{totalTasks}</div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-500 mb-2">
            <CheckCircle2 size={20} />
            <span className="font-medium text-gray-600 dark:text-gray-400">Completed</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{completedTasks}</div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-amber-500 mb-2">
            <Activity size={20} />
            <span className="font-medium text-gray-600 dark:text-gray-400">Completion Rate</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{completionRate}%</div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 text-red-500 mb-2">
            <AlertCircle size={20} />
            <span className="font-medium text-gray-600 dark:text-gray-400">Overdue Tasks</span>
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white">{data.overdueTasks}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Completions Over Time */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm col-span-1 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Tasks Completed (Last 7 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <Line type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="5 5" vertical={false} />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#3b82f6', fontWeight: 600 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Task Status Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 600 }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Task Priority Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
