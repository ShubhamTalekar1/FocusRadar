import React from 'react';
import { X, Trophy, Calendar, Target, Clock, TrendingUp, Award } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function WeeklyReview({ isOpen, onClose }) {
    const { tasks, categories, userStats } = useAppContext();

    if (!isOpen) return null;

    // Calculate Stats
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const totalTimeTracked = tasks.reduce((acc, curr) => acc + (curr.timeTracked || 0), 0);
    const formatTime = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}h ${minutes}m`;
    };

    // Calculate Category Performance
    const categoryPerformance = categories.map(cat => {
        const catTasks = tasks.filter(t => t.categoryId === cat.id);
        const completed = catTasks.filter(t => t.completed).length;
        const goal = cat.goal || 0;
        const progress = goal > 0 ? (completed / goal) * 100 : 0;
        return { ...cat, completed, progress };
    });

    const topCategory = categoryPerformance.reduce((prev, current) => (prev.completed > current.completed) ? prev : current, { name: 'None', completed: 0 });

    // Mock Weekly Data for Chart (in real app, use activityLog)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = days.map((day, i) => ({
        name: day,
        tasks: Math.floor(Math.random() * 8) + (i === 4 ? 5 : 0) // Mock data with a peak on Friday
    }));

    const maxTasks = Math.max(...data.map(d => d.tasks));
    const productiveDay = data.find(d => d.tasks === maxTasks)?.name || 'Today';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
                {/* Header */}
                <div className="sticky top-0 bg-zinc-900/90 backdrop-blur-sm border-b border-zinc-800 p-8 flex justify-between items-center z-10">
                    <div>
                        <div className="text-blue-500 font-bold tracking-widest uppercase text-sm mb-2">Weekly Report</div>
                        <h2 className="text-4xl font-bold text-white">Your Week in Review</h2>
                    </div>
                    <button onClick={onClose} className="p-2 bg-zinc-800 rounded-full text-gray-400 hover:text-white hover:bg-zinc-700 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    {/* Hero Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center mb-4">
                                <Trophy size={24} />
                            </div>
                            <div className="text-4xl font-bold text-white mb-1">{completedTasks}</div>
                            <div className="text-sm text-blue-400 font-medium">Tasks Completed</div>
                        </div>
                        <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 bg-purple-500/20 text-purple-500 rounded-full flex items-center justify-center mb-4">
                                <Clock size={24} />
                            </div>
                            <div className="text-4xl font-bold text-white mb-1">{formatTime(totalTimeTracked)}</div>
                            <div className="text-sm text-purple-400 font-medium">Focus Time</div>
                        </div>
                        <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                                <TrendingUp size={24} />
                            </div>
                            <div className="text-4xl font-bold text-white mb-1">{completionRate}%</div>
                            <div className="text-sm text-green-400 font-medium">Completion Rate</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Activity Chart */}
                        <div className="bg-zinc-800/30 border border-zinc-800 p-6 rounded-2xl">
                            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <Calendar size={20} className="text-orange-500" />
                                Daily Activity
                            </h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data}>
                                        <XAxis dataKey="name" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                        />
                                        <Bar dataKey="tasks" radius={[4, 4, 0, 0]}>
                                            {data.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.name === productiveDay ? '#f97316' : '#3f3f46'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-4 text-center text-sm text-gray-500">
                                Most productive day: <span className="text-orange-500 font-bold">{productiveDay}</span>
                            </div>
                        </div>

                        {/* Category Goals */}
                        <div className="bg-zinc-800/30 border border-zinc-800 p-6 rounded-2xl">
                            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <Target size={20} className="text-red-500" />
                                Category Goals
                            </h3>
                            <div className="space-y-4">
                                {categoryPerformance.map(cat => (
                                    <div key={cat.id}>
                                        <div className="flex justify-between text-sm mb-1.5">
                                            <span className="text-gray-300 font-medium">{cat.name}</span>
                                            <span className="text-gray-500">{cat.completed} / {cat.goal || 0}</span>
                                        </div>
                                        <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${cat.color.replace('text-', 'bg-').replace('bg-', 'bg-')}`}
                                                style={{ width: `${Math.min(cat.progress, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-8 p-4 bg-zinc-800/50 rounded-xl flex items-center gap-4">
                                <div className="p-3 bg-yellow-500/10 text-yellow-500 rounded-lg">
                                    <Award size={24} />
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 uppercase font-bold">Top Category</div>
                                    <div className="text-white font-bold text-lg">{topCategory.name}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
