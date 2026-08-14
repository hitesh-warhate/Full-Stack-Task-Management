import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useTasks } from '../hooks/useTasks';
import { MoreHorizontal, Plus, Clock, CheckCircle2, Circle } from 'lucide-react';
import TaskForm from '../components/tasks/TaskForm';

const columns = {
  'pending': { name: 'TODO', color: 'border-gray-200 dark:border-gray-700', bg: 'bg-gray-100/50 dark:bg-gray-800/50' },
  'in-progress': { name: 'IN PROGRESS', color: 'border-amber-200 dark:border-amber-900', bg: 'bg-amber-50/50 dark:bg-amber-900/10' },
  'completed': { name: 'COMPLETED', color: 'border-emerald-200 dark:border-emerald-900', bg: 'bg-emerald-50/50 dark:bg-emerald-900/10' }
};

const Kanban = () => {
  const { tasks, fetchTasks, loading, editTaskStatus } = useTasks();
  const [boardData, setBoardData] = useState({
    'pending': [],
    'in-progress': [],
    'completed': []
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    // Distribute tasks into columns whenever tasks data changes
    if (tasks) {
      const newBoard = { 'pending': [], 'in-progress': [], 'completed': [] };
      tasks.forEach(task => {
        if (newBoard[task.status]) {
          newBoard[task.status].push(task);
        } else {
          newBoard['pending'].push(task); // fallback
        }
      });
      setBoardData(newBoard);
    }
  }, [tasks]);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceCol = source.droppableId;
    const destCol = destination.droppableId;

    // Optimistically update UI
    const sourceItems = Array.from(boardData[sourceCol]);
    const destItems = Array.from(boardData[destCol]);
    const [movedTask] = sourceItems.splice(source.index, 1);

    movedTask.status = destCol; // update status optimistically

    if (sourceCol === destCol) {
      sourceItems.splice(destination.index, 0, movedTask);
      setBoardData({ ...boardData, [sourceCol]: sourceItems });
    } else {
      destItems.splice(destination.index, 0, movedTask);
      setBoardData({ ...boardData, [sourceCol]: sourceItems, [destCol]: destItems });
    }

    // Call backend
    if (sourceCol !== destCol) {
      try {
        await editTaskStatus(movedTask.id, destCol);
      } catch (err) {
        // Rollback on failure (simplified: just fetch fresh data)
        console.error("Failed to update status", err);
        fetchTasks();
      }
    }
  };

  const handleAddNew = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleEdit = (task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Kanban Board</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Drag and drop to track your progress.</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={20} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="flex-1 overflow-x-auto custom-scrollbar pb-4">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex gap-6 min-w-max h-full">
            {Object.entries(columns).map(([columnId, columnDef]) => (
              <div key={columnId} className={`w-80 rounded-2xl border ${columnDef.color} ${columnDef.bg} flex flex-col`}>
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                  <h3 className="font-bold text-sm tracking-wider text-gray-700 dark:text-gray-300">
                    {columnDef.name} <span className="ml-2 text-gray-400 font-normal">({boardData[columnId].length})</span>
                  </h3>
                  <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                    <MoreHorizontal size={18} />
                  </button>
                </div>
                
                <Droppable droppableId={columnId}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps} 
                      ref={provided.innerRef}
                      className={`flex-1 p-3 overflow-y-auto custom-scrollbar transition-colors ${snapshot.isDraggingOver ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                    >
                      {boardData[columnId].map((task, index) => (
                        <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              onClick={() => handleEdit(task)}
                              className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border ${snapshot.isDragging ? 'border-blue-500 shadow-md ring-1 ring-blue-500 scale-105' : 'border-gray-200 dark:border-gray-700'} mb-3 cursor-grab active:cursor-grabbing hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200`}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full
                                  ${task.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                                    task.priority === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 
                                    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}
                                >
                                  {task.priority}
                                </span>
                              </div>
                              <h4 className={`font-medium mb-1 line-clamp-2 ${task.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
                                {task.title}
                              </h4>
                              {task.due_date && (
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mt-3 bg-gray-50 dark:bg-gray-900/50 w-fit px-2 py-1 rounded-md">
                                  <Clock size={12} />
                                  <span>{new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>

      <TaskForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        taskToEdit={taskToEdit} 
      />
    </div>
  );
};

export default Kanban;
