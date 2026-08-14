import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useAi } from '../hooks/useAi';
import { CheckCircle2, Clock, ListTodo, TrendingUp, Bot, ArrowRight, Circle, CheckCircle } from 'lucide-react';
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
  const { tasks, fetchTasks, loading } = useTasks();
  const { getLoginReminder } = useAi();
  
  const [greeting, setGreeting] = useState('');
  const [reminder, setReminder] = useState('');
  const [reminderLoading, setReminderLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    fetchTasks();
    setGreeting(getGreeting());
    
    const fetchReminder = async () => {
      setReminderLoading(true);
      const msg = await getLoginReminder();
      if (msg) {
        setReminder(msg);
      }
      setReminderLoading(false);
    };
    fetchReminder();
  }, [fetchTasks, getLoginReminder]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const stats = {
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

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {greeting}, {user?.name?.split(' ')[0] || 'User'} <span className="animate-wave inline-block origin-bottom-right">👋</span>
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2 text-lg">Here's your productivity overview.</p>
      </div>

      {!reminderLoading && reminder && (
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg flex items-start gap-4">
          <div className="bg-white/20 p-2 rounded-xl shrink-0 mt-1">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              AI Assistant
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">Beta</span>
            </h3>
            <p className="text-blue-50 leading-relaxed">{reminder}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Tasks" 
          value={stats.total} 
          icon={ListTodo} 
          gradientClass="bg-gradient-to-br from-blue-500 to-blue-600" 
        />
        <StatCard 
          title="Completed" 
          value={stats.completed} 
          icon={CheckCircle2} 
          gradientClass="bg-gradient-to-br from-emerald-400 to-emerald-600" 
        />
        <StatCard 
          title="Pending" 
          value={stats.pending} 
          icon={Clock} 
          gradientClass="bg-gradient-to-br from-amber-400 to-amber-600" 
        />
        <StatCard 
          title="Productivity Score" 
          value={`${stats.score}%`} 
          icon={TrendingUp} 
          gradientClass="bg-gradient-to-br from-indigo-500 to-purple-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-8">
          {/* AI Briefing Placeholder */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-md p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Bot className="h-8 w-8" />
                <h2 className="text-xl font-bold">AI Productivity Briefing</h2>
              </div>
              <p className="text-indigo-100 text-lg mb-6 max-w-xl leading-relaxed">
                You have {todayTasks.length > 0 ? todayTasks.length : 'no'} tasks due today. Let's focus and get things done.
              </p>
              <div className="flex gap-4">
                <Link to="/tasks" className="px-5 py-2.5 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors shadow-sm">
                  View Tasks
                </Link>
                <button className="px-5 py-2.5 bg-indigo-700/50 hover:bg-indigo-700/70 border border-indigo-400/30 text-white font-semibold rounded-lg transition-colors backdrop-blur-sm">
                  Ask AI
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Productivity Placeholder */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
             <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Weekly Productivity</h2>
              <Link to="/analytics" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View Full Analytics <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50">
               <p className="text-gray-400 dark:text-gray-500">Analytics charts will be implemented in Phase 7</p>
            </div>
          </div>
        </div>

        <div>
          {/* Today's Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 h-full">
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
              <div className="space-y-4">
                {todayTasks.map(task => (
                  <div key={task.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl transition-colors group cursor-pointer">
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
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
