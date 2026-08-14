import { useState, useEffect } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfWeek, 
  endOfWeek, 
  addDays, 
  startOfMonth, 
  endOfMonth, 
  isSameMonth, 
  isSameDay, 
  isToday 
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Clock } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import TaskForm from '../components/tasks/TaskForm';

const Calendar = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const { tasks, fetchTasks, loading } = useTasks();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  
  const onDateClick = (day) => {
    setSelectedDate(day);
  };

  const handleAddNew = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleEdit = (task, e) => {
    e.stopPropagation();
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      if (!task.due_date) return false;
      return isSameDay(new Date(task.due_date), date);
    });
  };

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your tasks by due date.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-1">
            <button onClick={prevMonth} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <span className="font-semibold text-gray-700 dark:text-gray-200 w-32 text-center select-none">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <button onClick={nextMonth} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
          <button 
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm hidden sm:flex"
          >
            <Plus size={20} />
            <span>Add Task</span>
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    const startDate = startOfWeek(currentMonth);

    for (let i = 0; i < 7; i++) {
      days.push(
        <div key={i} className="text-center font-semibold text-sm text-gray-500 dark:text-gray-400 py-3 uppercase tracking-wider">
          {format(addDays(startDate, i), 'EEE')}
        </div>
      );
    }
    return <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        const dayTasks = getTasksForDate(cloneDay);
        
        days.push(
          <div
            key={day.toString()}
            onClick={() => onDateClick(cloneDay)}
            className={`min-h-[120px] p-2 border-r border-b border-gray-100 dark:border-gray-800 transition-colors cursor-pointer relative group
              ${!isSameMonth(day, monthStart) ? 'bg-gray-50/50 dark:bg-gray-900/30' : 'bg-white dark:bg-gray-800'}
              ${isSameDay(day, selectedDate) ? 'ring-1 ring-inset ring-blue-500 bg-blue-50/20 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'}
            `}
          >
            <div className="flex justify-between items-start">
              <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium
                ${isToday(day) ? 'bg-blue-600 text-white shadow-sm' : 
                  !isSameMonth(day, monthStart) ? 'text-gray-400 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300'}`}
              >
                {formattedDate}
              </span>
              
              {/* Mobile Task Indicator */}
              {dayTasks.length > 0 && (
                <span className="sm:hidden w-2 h-2 rounded-full bg-blue-500 mt-3 mr-1"></span>
              )}
            </div>
            
            {/* Desktop Tasks */}
            <div className="hidden sm:flex flex-col gap-1 mt-2 overflow-y-auto max-h-[80px] custom-scrollbar">
              {dayTasks.map(task => (
                <div 
                  key={task.id}
                  onClick={(e) => handleEdit(task, e)}
                  className={`text-xs px-2 py-1 rounded truncate transition-colors border
                    ${task.status === 'completed' ? 'bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-700 dark:border-gray-600 line-through' :
                      task.priority === 'high' ? 'bg-red-50 border-red-100 text-red-700 dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40' :
                      task.priority === 'medium' ? 'bg-amber-50 border-amber-100 text-amber-700 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40' :
                      'bg-green-50 border-green-100 text-green-700 dark:bg-green-900/20 dark:border-green-900/30 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40'
                    }
                  `}
                >
                  {task.title}
                </div>
              ))}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="border-l border-t border-gray-100 dark:border-gray-800 rounded-b-xl overflow-hidden">{rows}</div>;
  };

  const selectedDayTasks = getTasksForDate(selectedDate);

  return (
    <div className="h-full flex flex-col space-y-4 animate-in fade-in duration-500">
      {renderHeader()}
      
      {/* Main Calendar View */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden flex-1 flex flex-col">
        {renderDays()}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {renderCells()}
        </div>
      </div>

      {/* Mobile view for tasks on selected date */}
      <div className="sm:hidden bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mt-4">
        <h3 className="font-bold text-gray-900 dark:text-white mb-3">
          Tasks for {format(selectedDate, 'MMM d, yyyy')}
        </h3>
        {selectedDayTasks.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No tasks due on this date.</p>
        ) : (
          <div className="space-y-2">
            {selectedDayTasks.map(task => (
              <div 
                key={task.id}
                onClick={(e) => handleEdit(task, e)}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-700"
              >
                <div className={`w-2 h-2 rounded-full 
                  ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-green-500'}
                `}></div>
                <div className="flex-1 overflow-hidden">
                  <p className={`text-sm font-medium truncate ${task.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
                    {task.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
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

export default Calendar;
