import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useAnalytics } from '../hooks/useAnalytics';
import { useGoals } from '../hooks/useGoals';
import { useGamification } from '../hooks/useGamification';
import { CheckCircle2, Clock, ListTodo, TrendingUp, ArrowRight, Circle, CheckCircle, Target, Award, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, colorClass, gradientClass }) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex items-center gap-5 transition-all duration-200 hover:shadow-md">
    <div className={`p-4 rounded-xl ${gradientClass} text-white shadow-sm`}>
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { tasks, fetchTasks, loading: tasksLoading } = useTasks();
  const { data: analyticsData, fetchAnalytics, loading: analyticsLoading } = useAnalytics();
  const { goals, fetchGoals } = useGoals();
  const { stats, fetchStats } = useGamification();
  
  const [greeting, setGreeting] = useState('');

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    setGreeting(getGreeting());
    fetchTasks();
    fetchAnalytics();
    fetchGoals();
    fetchStats();
  }, [fetchTasks, fetchAnalytics, fetchGoals, fetchStats]);

  if (tasksLoading || analyticsLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending: tasks.filter(t => t.status === 'pending').length,
    score: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0
  };

  const todayTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    const today = new Date();
    const taskDate = new Date(t.due_date);
    return taskDate.toDateString() === today.toDateString();
  });

  const activeGoals = goals.filter(g => g.status !== 'completed').slice(0, 3);
  
  // Format focus time
  const focusMinutes = stats?.total_focus_time || 0;
  const focusFormatted = focusMinutes > 60 
    ? `${Math.floor(focusMinutes / 60)}h ${focusMinutes % 60}m` 
    : `${focusMinutes}m`;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {greeting}, {user?.name?.split(' ')[0] || 'User'} <span className="animate-wave inline-block origin-bottom-right">👋</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Here's your productivity overview.</p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Tasks" 
          value={taskStats.total} 
          icon={ListTodo} 
          gradientClass="bg-gradient-to-br from-blue-500 to-blue-600" 
        />
        <StatCard 
          title="Completed" 
          value={taskStats.completed} 
          icon={CheckCircle2} 
          gradientClass="bg-gradient-to-br from-emerald-400 to-emerald-600" 
        />
        <StatCard 
          title="Pending" 
          value={taskStats.pending} 
          icon={Clock} 
          gradientClass="bg-gradient-to-br from-amber-400 to-amber-600" 
        />
        <StatCard 
          title="Productivity Score" 
          value={`${taskStats.score}%`} 
          icon={TrendingUp} 
          gradientClass="bg-gradient-to-br from-indigo-500 to-purple-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 width on large screens) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Welcome/Quick Action Banner */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-md p-6 sm:p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2">Ready to conquer the day?</h2>
              <p className="text-indigo-100 text-lg mb-6 max-w-xl leading-relaxed">
                You have {todayTasks.length > 0 ? todayTasks.length : 'no'} tasks due today. Stay focused and keep your streak alive!
              </p>
              <div className="flex gap-4">
                <Link to="/tasks" className="px-5 py-2.5 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors shadow-sm">
                  View Tasks
                </Link>
                <Link to="/focus" className="px-5 py-2.5 bg-indigo-700/50 hover:bg-indigo-700/70 border border-indigo-400/30 text-white font-semibold rounded-lg transition-colors backdrop-blur-sm">
                  Start Focus Mode
                </Link>
              </div>
            </div>
          </div>

          {/* Gamification & Focus Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                <Award className="h-8 w-8 text-blue-500" />
              </div>
              <h3 className="text-gray-500 dark:text-gray-400 font-medium mb-1">Current Level</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Lvl {stats?.level || 1}</p>
              <p className="text-sm text-gray-500">
                {stats?.xp || 0} XP Total • <span className="text-orange-500 font-medium">{stats?.streak_days || 0} Day Streak 🔥</span>
              </p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-center items-center text-center">
              <div className="w-16 h-16 rounded-full bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center mb-4">
                <Timer className="h-8 w-8 text-purple-500" />
              </div>
              <h3 className="text-gray-500 dark:text-gray-400 font-medium mb-1">Total Focus Time</h3>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{focusFormatted}</p>
              <p className="text-sm text-gray-500">
                From {stats?.focus_sessions_completed || 0} completed sessions
              </p>
            </div>
          </div>

          {/* Goals Overview */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-500" /> Active Goals
              </h2>
              <Link to="/goals" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            
            {activeGoals.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active goals found.</p>
            ) : (
              <div className="space-y-4">
                {activeGoals.map(goal => (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-900 dark:text-white">{goal.title}</span>
                      <span className="text-gray-500">{goal.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${goal.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          
          {/* Today's Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Today's Tasks</h2>
            </div>
            
            {todayTasks.length === 0 ? (
              <div className="text-center py-10">
                 <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 mb-4">
                  <CheckCircle2 className="h-8 w-8" />
                 </div>
                 <p className="text-gray-900 dark:text-white font-medium mb-1">You're all caught up!</p>
                 <p className="text-gray-500 dark:text-gray-400 text-sm">No tasks due today.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                {todayTasks.map(task => (
                  <div key={task.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors group cursor-pointer border border-transparent hover:border-gray-100 dark:hover:border-gray-700">
                    {task.status === 'completed' ? (
                      <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-gray-300 dark:text-gray-600 shrink-0 mt-0.5 group-hover:text-blue-500 transition-colors" />
                    )}
                    <div>
                      <p className={`font-medium ${task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                        {task.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 capitalize">{task.priority} Priority</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Overdue Alert */}
          {analyticsData?.overdueTasks > 0 && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-red-800 dark:text-red-400 font-semibold mb-1">Action Required</p>
                <p className="text-red-600 dark:text-red-500 text-sm">You have {analyticsData.overdueTasks} overdue task(s).</p>
              </div>
              <Link to="/tasks" className="text-red-600 bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
                Review
              </Link>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
