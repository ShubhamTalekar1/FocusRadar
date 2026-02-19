import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Trophy, Star } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function XPBar() {
    const { userStats } = useAppContext();

    // Fallback if userStats is undefined derived from context
    if (!userStats) return null;

    const { level, xp, nextLevelXp, points } = userStats;
    const progress = Math.min(100, Math.round((xp / nextLevelXp) * 100));

    return (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 mb-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

            <div className="flex justify-between items-end mb-2 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-yellow-500/20 text-yellow-500 flex items-center justify-center border border-yellow-500/20 shadow-lg shadow-yellow-500/10">
                        <Trophy size={20} />
                    </div>
                    <div>
                        <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">Level {level}</div>
                        <div className="text-white font-bold text-lg">Focus Master</div>
                    </div>
                </div>
                <div className="text-right">
                    <div className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">Total Points</div>
                    <div className="text-purple-400 font-bold flex items-center gap-1 justify-end">
                        <Star size={14} fill="currentColor" />
                        {points}
                    </div>
                </div>
            </div>

            <div className="relative z-10">
                <div className="flex justify-between text-xs text-gray-400 mb-1.5">
                    <span>XP Progress</span>
                    <span>{xp} / {nextLevelXp} XP</span>
                </div>
                <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(168,85,247,0.4)]"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
