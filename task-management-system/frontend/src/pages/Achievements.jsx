import { useEffect } from 'react';
import { useGamification } from '../hooks/useGamification';
import { Trophy, Star, Crown, Target, Folder, Lock, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const Achievements = () => {
  const { stats, earned, all, newlyEarned, fetchStats, clearNewlyEarned, loading } = useGamification();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (newlyEarned && newlyEarned.length > 0) {
      // Could show a toast notification here
      const timer = setTimeout(() => {
        clearNewlyEarned();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [newlyEarned, clearNewlyEarned]);

  const getIcon = (iconName, isLocked = false) => {
    const IconComponent = {
      Trophy,
      Star,
      Crown,
      Target,
      Folder
    }[iconName] || Trophy;

    if (isLocked) {
      return <Lock className="h-8 w-8 text-gray-400 dark:text-gray-600" />;
    }

    return <IconComponent className="h-8 w-8" />;
  };

  const getLevelProgress = (xp) => {
    // Basic formula from backend: Level = floor(sqrt(xp) / 10) + 1
    // Let's calculate xp needed for next level
    const currentLevel = Math.floor(Math.sqrt(xp) / 10) + 1;
    const currentLevelXp = Math.pow((currentLevel - 1) * 10, 2);
    const nextLevelXp = Math.pow(currentLevel * 10, 2);
    const xpIntoLevel = xp - currentLevelXp;
    const xpNeededForLevel = nextLevelXp - currentLevelXp;
    
    return {
      progress: Math.min(100, Math.max(0, Math.round((xpIntoLevel / xpNeededForLevel) * 100))),
      currentLevelXp,
      nextLevelXp,
      xpIntoLevel,
      xpNeededForLevel
    };
  };

  if (loading || !stats) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const { progress, nextLevelXp } = getLevelProgress(stats.xp);
  const earnedIds = new Set(earned.map(e => e.id));

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* Newly Earned Banner */}
      {newlyEarned && newlyEarned.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl shadow-lg p-6 text-white animate-in slide-in-from-top-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Trophy className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Achievement Unlocked!</h2>
              <p className="opacity-90">You just earned: {newlyEarned.map(a => a.title).join(', ')}</p>
            </div>
          </div>
        </div>
      )}

      {/* User Stats Card */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex-shrink-0 relative">
          <div className="w-32 h-32 rounded-full border-4 border-blue-100 dark:border-blue-900/50 flex items-center justify-center bg-white dark:bg-gray-800 shadow-inner z-10 relative">
            <span className="text-5xl font-black bg-clip-text text-transparent bg-gradient-to-br from-blue-600 to-purple-600">
              {stats.level}
            </span>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm z-20 border-2 border-white dark:border-gray-800">
            LEVEL
          </div>
        </div>

        <div className="flex-1 w-full z-10">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{stats.name}'s Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Keep completing tasks to level up!</p>
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-gray-700 dark:text-gray-300">Experience Points (XP)</span>
              <span className="text-blue-600 dark:text-blue-400 font-bold">{stats.xp} / {nextLevelXp} XP</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-4 overflow-hidden shadow-inner">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute top-0 bottom-0 left-0 right-0 w-full h-full bg-white/20 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Badges & Achievements</h2>
          <span className="text-sm font-medium bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-gray-600 dark:text-gray-300">
            {earned.length} / {all.length} Unlocked
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {all.map(achievement => {
            const isEarned = earnedIds.has(achievement.id);
            const earnedDetails = earned.find(e => e.id === achievement.id);

            return (
              <div 
                key={achievement.id} 
                className={`relative overflow-hidden rounded-2xl p-6 transition-all duration-300 border
                  ${isEarned 
                    ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md' 
                    : 'bg-gray-50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800 opacity-70 grayscale'}
                `}
              >
                {/* Earned Checkmark */}
                {isEarned && (
                  <div className="absolute top-4 right-4 text-emerald-500">
                    <CheckCircle2 size={24} />
                  </div>
                )}

                <div className="flex flex-col items-center text-center">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 shadow-sm
                    ${isEarned 
                      ? 'bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 text-amber-600 dark:text-amber-500' 
                      : 'bg-gray-200 dark:bg-gray-800'}
                  `}>
                    {getIcon(achievement.icon, !isEarned)}
                  </div>
                  
                  <h3 className={`text-lg font-bold mb-2 ${isEarned ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                    {achievement.title}
                  </h3>
                  
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 h-10 line-clamp-2">
                    {achievement.description}
                  </p>
                  
                  <div className="w-full flex justify-between items-center mt-auto pt-4 border-t border-gray-100 dark:border-gray-700/50">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      +{achievement.xp_reward} XP
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {isEarned ? format(new Date(earnedDetails.earned_at), 'MMM d, yyyy') : 'Locked'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Achievements;
