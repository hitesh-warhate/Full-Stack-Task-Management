import { useEffect, useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { Plus, Search, Filter, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import TaskForm from '../components/tasks/TaskForm';

const Tasks = () => {
  const { tasks, fetchTasks, loading, removeTask, editTaskStatus } = useTasks();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleEdit = (task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await removeTask(id);
    }
  };

  const handleToggleComplete = async (id, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    await editTaskStatus(id, newStatus);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-gray-500 mt-1">Manage your tasks and priorities.</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input 
            type="text" 
            placeholder="Search tasks..." 
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4">
          <select 
            className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <select 
            className="rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white rounded-xl border border-gray-100 border-dashed">
            No tasks found. Create one to get started!
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow relative group">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize
                  ${task.priority === 'high' ? 'bg-red-100 text-red-700' : 
                    task.priority === 'medium' ? 'bg-amber-100 text-amber-700' : 
                    'bg-green-100 text-green-700'}`}
                >
                  {task.priority}
                </span>
                <span className={`text-xs font-medium capitalize ${
                  task.status === 'completed' ? 'text-emerald-600' :
                  task.status === 'in-progress' ? 'text-amber-600' : 'text-gray-500'
                }`}>
                  {task.status.replace('-', ' ')}
                </span>
              </div>
              <h3 className={`font-bold text-lg mb-2 ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                {task.title}
              </h3>
              {task.description && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{task.description}</p>
              )}
              {task.due_date && (
                <p className="text-xs text-gray-500 mt-auto">
                  Due: {new Date(task.due_date).toLocaleDateString()}
                </p>
              )}
              
              <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button 
                  onClick={() => handleToggleComplete(task.id, task.status)}
                  className="p-1.5 bg-gray-100 rounded-md text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                  title={task.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}
                >
                  <CheckCircle2 size={16} />
                </button>
                <button 
                  onClick={() => handleEdit(task)}
                  className="p-1.5 bg-gray-100 rounded-md text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                  title="Edit Task"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(task.id)}
                  className="p-1.5 bg-gray-100 rounded-md text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete Task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <TaskForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        taskToEdit={taskToEdit} 
      />
    </div>
  );
};

export default Tasks;
