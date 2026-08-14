import { useState, useEffect } from 'react';
import { useGoals } from '../hooks/useGoals';
import { Plus, Target, MoreVertical, Trophy, Clock, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const GoalForm = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({ title: '', target_date: '' });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ title: '', target_date: '' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">New Goal</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300">
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Goal Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="E.g., Become a Senior Developer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Date</label>
            <input
              type="date"
              value={formData.target_date}
              onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm">
              Create Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Goals = () => {
  const { goals, fetchGoals, addGoal, loading } = useGoals();
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleCreateGoal = async (data) => {
    await addGoal(data);
    fetchGoals(); // Refresh to get correct progress
  };

  if (loading && goals.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Goals</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Set big objectives and track your progress to achieve them.</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
        >
          <Plus size={20} />
          <span>New Goal</span>
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 mb-4">
            <Target className="h-8 w-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No goals yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">Goals help you stay focused on the bigger picture. Create one to get started.</p>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="px-6 py-2.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-lg hover:bg-gray-800 dark:hover:bg-white transition-colors"
          >
            Set your first goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {goals.map(goal => {
            const progress = goal.progress || 0;
            const isCompleted = progress === 100 && parseInt(goal.total_tasks) > 0;

            return (
              <div key={goal.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl shadow-sm ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                      {isCompleted ? <Trophy className="h-6 w-6" /> : <Target className="h-6 w-6" />}
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${isCompleted ? 'text-gray-500 dark:text-gray-400 line-through' : 'text-gray-900 dark:text-white'} line-clamp-1`}>
                        {goal.title}
                      </h3>
                      {goal.target_date && (
                        <div className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 mt-1">
                          <Clock size={14} />
                          <span>Target: {format(new Date(goal.target_date), 'MMM d, yyyy')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical size={20} />
                  </button>
                </div>
                
                <div className="mt-8 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {isCompleted ? 'Goal Achieved! 🎉' : 'Progress'}
                    </span>
                    <span className="font-bold text-gray-900 dark:text-white">{progress}% Complete</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div 
                      className={`h-3 rounded-full transition-all duration-1000 ease-out ${isCompleted ? 'bg-emerald-500' : 'bg-gradient-to-r from-blue-500 to-indigo-500'}`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  
                  {parseInt(goal.total_tasks) > 0 ? (
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 pt-2">
                      <CheckCircle2 size={16} className={isCompleted ? 'text-emerald-500' : 'text-gray-400'} />
                      <span>{goal.completed_tasks} of {goal.total_tasks} tasks completed</span>
                    </div>
                  ) : (
                    <div className="text-sm text-amber-600 dark:text-amber-500 pt-2 flex items-center gap-1">
                      <span>⚠️ No tasks linked to this goal yet.</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSubmit={handleCreateGoal}
      />
    </div>
  );
};

export default Goals;
