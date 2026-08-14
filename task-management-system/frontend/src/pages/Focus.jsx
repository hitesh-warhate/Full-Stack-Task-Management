import { useState, useEffect, useRef } from 'react';
import { useFocus } from '../hooks/useFocus';
import { useTasks } from '../hooks/useTasks';
import { Timer, Play, Pause, Square, History, Plus } from 'lucide-react';
import { format } from 'date-fns';

const Focus = () => {
  const { sessions, fetchSessions, saveSession } = useFocus();
  const { tasks, fetchTasks } = useTasks();
  
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 mins default
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('pomodoro'); // pomodoro, shortBreak, longBreak
  const [selectedTask, setSelectedTask] = useState('');
  
  const initialTime = mode === 'pomodoro' ? 25 * 60 : mode === 'shortBreak' ? 5 * 60 : 15 * 60;

  useEffect(() => {
    fetchSessions();
    fetchTasks();
  }, [fetchSessions, fetchTasks]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      clearInterval(interval);
      setIsActive(false);
      handleSessionComplete();
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleSessionComplete = async () => {
    // Only log if it was a work session
    if (mode === 'pomodoro') {
      const durationMinutes = 25; // Could be dynamic if we allow custom times
      await saveSession({
        task_id: selectedTask || null,
        duration_minutes: durationMinutes
      });
      fetchSessions();
    }
    // Play sound notification here if desired
    alert(`${mode === 'pomodoro' ? 'Focus session' : 'Break'} complete!`);
    switchMode('shortBreak');
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(initialTime);
  };

  const switchMode = (newMode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(newMode === 'pomodoro' ? 25 * 60 : newMode === 'shortBreak' ? 5 * 60 : 15 * 60);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const formatTimeDisplay = formatTime(timeLeft);
  const progress = ((initialTime - timeLeft) / initialTime) * 100;

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Focus Mode</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Use the Pomodoro technique to maximize productivity.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Timer Section */}
        <div className="lg:col-span-2 flex flex-col items-center">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-lg border border-gray-100 dark:border-gray-700 w-full max-w-2xl relative overflow-hidden">
            
            {/* Mode Selector */}
            <div className="flex justify-center mb-12 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-xl max-w-md mx-auto">
              <button 
                onClick={() => switchMode('pomodoro')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${mode === 'pomodoro' ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
              >
                Focus
              </button>
              <button 
                onClick={() => switchMode('shortBreak')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${mode === 'shortBreak' ? 'bg-white dark:bg-gray-800 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
              >
                Short Break
              </button>
              <button 
                onClick={() => switchMode('longBreak')}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${mode === 'longBreak' ? 'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
              >
                Long Break
              </button>
            </div>

            {/* Timer Display */}
            <div className="relative flex justify-center items-center mb-12">
              <svg className="w-64 h-64 transform -rotate-90">
                <circle cx="128" cy="128" r="120" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100 dark:text-gray-700" />
                <circle 
                  cx="128" 
                  cy="128" 
                  r="120" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray={120 * 2 * Math.PI}
                  strokeDashoffset={120 * 2 * Math.PI - (progress / 100) * 120 * 2 * Math.PI}
                  className={`transition-all duration-1000 ease-linear ${mode === 'pomodoro' ? 'text-blue-500' : mode === 'shortBreak' ? 'text-emerald-500' : 'text-indigo-500'}`} 
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-6xl font-black text-gray-900 dark:text-white tracking-tight">{formatTimeDisplay}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center items-center gap-6 mb-8">
              <button 
                onClick={toggleTimer}
                className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105 active:scale-95 ${mode === 'pomodoro' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' : mode === 'shortBreak' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30'}`}
              >
                {isActive ? <Pause className="h-10 w-10 fill-current" /> : <Play className="h-10 w-10 fill-current ml-2" />}
              </button>
              
              <button 
                onClick={resetTimer}
                className="w-14 h-14 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                title="Reset Timer"
              >
                <Square className="h-5 w-5 fill-current" />
              </button>
            </div>

            {/* Task Selection */}
            {mode === 'pomodoro' && (
              <div className="max-w-sm mx-auto">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 text-center">Focusing on:</label>
                <select 
                  className="w-full rounded-xl border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value)}
                  disabled={isActive}
                >
                  <option value="">No specific task</option>
                  {tasks.filter(t => t.status !== 'completed').map(task => (
                    <option key={task.id} value={task.id}>{task.title}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* History Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col h-full max-h-[600px]">
          <div className="flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
            <History size={20} />
            <h2 className="text-xl font-bold">Recent Sessions</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
            {sessions.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                <Timer className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p>No focus sessions yet.</p>
                <p className="text-sm mt-1">Complete a pomodoro to log it here!</p>
              </div>
            ) : (
              sessions.map(session => (
                <div key={session.id} className="p-4 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {session.duration_minutes} Minutes
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-800 px-2 py-1 rounded-full">
                      +{session.duration_minutes * 2} XP
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1 mb-2">
                    {session.task_title ? `Task: ${session.task_title}` : 'Deep Work'}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {format(new Date(session.start_time), 'MMM d, h:mm a')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Focus;
