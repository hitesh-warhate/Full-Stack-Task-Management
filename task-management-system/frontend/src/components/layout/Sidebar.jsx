import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  KanbanSquare, 
  Calendar, 
  BarChart2, 
  Target, 
  Award, 
  Timer, 
  Bot, 
  User, 
  Settings,
  X,
  Folder
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const mainNavItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Projects', path: '/projects', icon: Folder },
    { name: 'Kanban', path: '/kanban', icon: KanbanSquare },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
    { name: 'Goals', path: '/goals', icon: Target },
    { name: 'Achievements', path: '/achievements', icon: Award },
    { name: 'Focus Mode', path: '/focus', icon: Timer },
    { name: 'AI Assistant', path: '/ai-assistant', icon: Bot },
  ];

  const bottomNavItems = [
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const NavList = ({ items }) => (
    <ul role="list" className="flex flex-1 flex-col gap-y-1">
      {items.map((item) => (
        <li key={item.name}>
          <NavLink
            to={item.path}
            onClick={() => { if (window.innerWidth < 1024) toggleSidebar(); }}
            className={({ isActive }) =>
              `group flex gap-x-3 rounded-lg p-2.5 text-sm leading-6 font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800'
              }`
            }
          >
            <item.icon 
              className="h-5 w-5 shrink-0 opacity-80 group-hover:opacity-100" 
              aria-hidden="true" 
            />
            {item.name}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      {/* Mobile sidebar backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/80 backdrop-blur-sm transition-opacity lg:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Sidebar component */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 shrink-0 items-center justify-between px-6 border-b border-gray-200 dark:border-gray-800 lg:hidden">
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
            TaskFlow
          </span>
          <button onClick={toggleSidebar} className="p-2 -mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="flex h-[calc(100%-4rem)] lg:h-full flex-col px-4 pb-4 pt-6 overflow-y-auto custom-scrollbar">
          <nav className="flex flex-1 flex-col h-full">
            <div className="flex-1">
              <NavList items={mainNavItems} />
            </div>
            
            <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-800">
              <NavList items={bottomNavItems} />
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
