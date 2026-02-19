import React, { useState } from 'react';
import { Plus, Search, Check, ListFilter, Target, Flame, Timer, Activity, TrendingUp, Clock, Pencil, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppContext } from '../context/AppContext';
import TaskDialog from './TaskDialog';
import CategoryDialog from './CategoryDialog';
import TimeTrackerDialog from './TimeTrackerDialog';
import RadarView from './RadarView';
import XPBar from './XPBar';
import AnalyticsView from './AnalyticsView';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import SortableTaskItem from './SortableTaskItem';
import FocusMode from './FocusMode';
import WeeklyReview from './WeeklyReview';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function Dashboard() {
    const { tasks, categories, toggleTask, addTask, updateTask, deleteTask, reorderTasks, getCategory, addCategory, resetData } = useAppContext();
    const [activeTab, setActiveTab] = useState('tasks');
    const [filter, setFilter] = useState('all');

    const [priorityFilter, setPriorityFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);

    // Time Tracking State
    const [isTimeTrackerOpen, setIsTimeTrackerOpen] = useState(false);
    const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
    const [isWeeklyReviewOpen, setIsWeeklyReviewOpen] = useState(false);
    const [activeTaskId, setActiveTaskId] = useState(null);

    const filteredTasks = tasks.filter(task => {
        // Tab Filter
        if (activeTab === 'habits' && !task.isHabit) return false;
        if (activeTab === 'tasks' && task.isHabit) return false;

        // Status Filter
        if (filter === 'active' && task.completed) return false;
        if (filter === 'completed' && !task.completed) return false;

        // Priority Filter
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

        // Search Filter
        if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

        return true;
    });

    const activeCount = tasks.filter(t => !t.completed).length;
    const completedCount = tasks.filter(t => t.completed).length;
    const totalCount = tasks.length;
    const totalCompletionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // Advanced Stats
    const activeHabitsCount = tasks.filter(t => t.isHabit && !t.completed).length;
    const totalHabitsCount = tasks.filter(t => t.isHabit).length;
    const totalTimeTracked = tasks.reduce((acc, curr) => acc + (curr.timeTracked || 0), 0);
    const bestStreak = tasks.reduce((max, t) => (t.isHabit && (t.streak || 0) > max ? t.streak : max), 0);

    const formatTotalTime = (seconds) => {
        if (!seconds) return '0m';
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    };

    // Calculate Radar Data
    const radarData = categories.map(cat => {
        const catTasks = tasks.filter(t => t.categoryId === cat.id);
        const completed = catTasks.filter(t => t.completed).length;
        const total = catTasks.length;
        const value = total === 0 ? 0 : Math.round((completed / total) * 100);
        return { subject: cat.name, A: value, fullMark: 100, color: cat.color };
    });

    // Calculate Goal Progress
    const getCategoryProgress = (categoryId) => {
        const catTasks = tasks.filter(t => t.categoryId === categoryId);
        const completed = catTasks.filter(t => t.completed).length;
        return completed;
    };

    const activeCategories = radarData.filter(d => tasks.some(t => t.categoryId === categories.find(c => c.name === d.subject)?.id));
    const balanceScore = activeCategories.length > 0
        ? Math.round(activeCategories.reduce((acc, curr) => acc + curr.A, 0) / activeCategories.length)
        : 0;

    const handleAddCategory = ({ name, color }) => {
        const colorMap = {
            'bg-blue-500': { text: 'text-blue-500', light: 'bg-blue-500/10' },
            'bg-green-500': { text: 'text-green-500', light: 'bg-green-500/10' },
            'bg-red-500': { text: 'text-red-500', light: 'bg-red-500/10' },
            'bg-orange-500': { text: 'text-orange-500', light: 'bg-orange-500/10' },
            'bg-pink-500': { text: 'text-pink-500', light: 'bg-pink-500/10' },
            'bg-purple-500': { text: 'text-purple-500', light: 'bg-purple-500/10' },
            'bg-yellow-500': { text: 'text-yellow-500', light: 'bg-yellow-500/10' },
            'bg-cyan-500': { text: 'text-cyan-500', light: 'bg-cyan-500/10' },
        };
        const styles = colorMap[color] || { text: 'text-gray-500', light: 'bg-gray-500/10' };
        addCategory({ name, color, textColor: styles.text, bgLight: styles.light });
    };

    const openTimeTracker = (taskId) => {
        setActiveTaskId(taskId);
        setIsTimeTrackerOpen(true);
    };

    const handleTimeSave = (seconds) => {
        if (activeTaskId) {
            const task = tasks.find(t => t.id === activeTaskId);
            updateTask(activeTaskId, { timeTracked: (task.timeTracked || 0) + seconds });
        }
    };

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            reorderTasks(active.id, over.id);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-full">
            {/* Left Column: Task Management */}
            <div className="md:col-span-7 flex flex-col gap-6 h-full overflow-hidden">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-white">FocusRadar</h1>
                    <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Precision Task Management</p>
                </div>

                {/* Add New Task Button */}
                <button
                    onClick={() => setIsDialogOpen(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
                >
                    <Plus size={20} />
                    Add New Task
                </button>

                <button
                    onClick={() => setIsFocusModeOpen(true)}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors border border-zinc-700 hover:border-zinc-600 mb-2"
                >
                    <Target size={20} className="text-blue-500" />
                    Enter Focus Mode
                </button>

                <button
                    onClick={() => setIsWeeklyReviewOpen(true)}
                    className="w-full bg-zinc-800 hover:bg-zinc-700 text-gray-300 hover:text-white font-medium py-2 rounded-lg flex items-center justify-center gap-2 transition-colors border border-zinc-700 hover:border-zinc-600 text-sm"
                >
                    <Activity size={16} className="text-purple-500" />
                    Weekly Review
                </button>

                {/* <div className="mt-auto pt-4 border-t border-zinc-800">
                    <button
                        onClick={resetData}
                        className="w-full flex items-center justify-center gap-2 text-xs text-red-500 hover:text-red-400 p-2 rounded-lg hover:bg-zinc-800 transition-colors opacity-60 hover:opacity-100"
                    >
                        <Trash2 size={14} />
                        Reset All Data
                    </button>
                </div> */}

                {/* Tabs */}
                <div className="grid grid-cols-2 bg-zinc-900 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('tasks')}
                        className={cn(
                            "py-2 text-sm font-medium rounded-md transition-colors",
                            activeTab === 'tasks' ? "bg-blue-600 text-white shadow-sm" : "text-gray-400 hover:text-white hover:bg-zinc-800"
                        )}
                    >
                        Tasks
                    </button>
                    <button
                        onClick={() => setActiveTab('habits')}
                        className={cn(
                            "py-2 text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-2",
                            activeTab === 'habits' ? "bg-blue-600 text-white shadow-sm" : "text-gray-400 hover:text-white hover:bg-zinc-800"
                        )}
                    >
                        <Target size={16} />
                        Habits
                    </button>
                </div>

                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={activeTab === 'habits' ? "Search habits..." : "Search tasks..."}
                        className="w-full bg-zinc-900 text-white pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 placeholder-gray-600 transition-shadow"
                    />
                </div>

                {/* Filters */}
                <div className="flex justify-between items-center bg-zinc-900 p-1 rounded-lg text-sm">
                    <div className="flex gap-1 flex-1">
                        {['All', 'Active', 'Completed'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f.toLowerCase())}
                                className={cn(
                                    "px-4 py-1.5 rounded transition-colors flex-1 capitalize",
                                    filter === f.toLowerCase() ? "bg-zinc-800 text-white shadow-sm" : "text-gray-400 hover:text-zinc-300"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <div className="relative group ml-2">
                        <button className="px-4 py-1.5 text-gray-400 hover:text-white flex items-center gap-2 border-l border-zinc-800 capitalize">
                            <ListFilter size={16} />
                            {priorityFilter === 'all' ? 'All Priority' : priorityFilter}
                        </button>
                        <div className="absolute right-0 top-full mt-2 w-32 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden z-20 hidden group-hover:block">
                            {['all', 'high', 'medium', 'low'].map(p => (
                                <button
                                    key={p}
                                    onClick={() => setPriorityFilter(p)}
                                    className={cn(
                                        "w-full text-left px-4 py-2 text-sm hover:bg-zinc-800 capitalize",
                                        priorityFilter === p ? "text-blue-500 bg-blue-500/10" : "text-gray-400"
                                    )}
                                >
                                    {p === 'all' ? 'All Priority' : p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Task List */}
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={filteredTasks} strategy={verticalListSortingStrategy}>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent pb-4">
                            {filteredTasks.map(task => (
                                <SortableTaskItem key={task.id} task={task} openTimeTracker={openTimeTracker} />
                            ))}
                            {filteredTasks.length === 0 && (
                                <div className="text-center py-20 text-gray-500 flex flex-col items-center justify-center h-full border-2 border-dashed border-zinc-900 rounded-xl">
                                    <p>{activeTab === 'habits' ? "No habits found" : "No tasks found"}</p>
                                    <button onClick={() => setIsDialogOpen(true)} className="text-blue-500 text-sm mt-2 hover:underline">
                                        {activeTab === 'habits' ? "Create your first habit to start tracking" : "Create a task"}
                                    </button>
                                </div>
                            )}
                        </div>
                    </SortableContext>
                </DndContext>
            </div>


            {/* Right Column: Analytics & Radar */}
            <div className="md:col-span-5 flex flex-col gap-6 h-full overflow-hidden pb-4">
                <XPBar />
                <AnalyticsView />

                {/* Radar Chart Section */}
                <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 backdrop-blur-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <h2 className="text-lg font-semibold mb-2 text-white flex items-center gap-2">
                        <Activity size={18} className="text-blue-500" />
                        Completion Radar
                    </h2>
                    <div className="h-64 relative z-10">
                        <RadarView data={radarData} />
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <StatCard icon={Target} label="TOTAL TASKS" value={totalCount} color="text-blue-500" />
                    <StatCard icon={Check} label="COMPLETED" value={completedCount} color="text-green-500" />
                    <StatCard icon={Flame} label="BEST STREAK" value={bestStreak} color="text-orange-500" />
                    <StatCard icon={Timer} label="TIME TRACKED" value={formatTotalTime(totalTimeTracked)} color="text-blue-400" />
                    <StatCard icon={Activity} label="BALANCE SCORE" value={`${balanceScore}%`} color="text-purple-500" />
                    <StatCard icon={TrendingUp} label="COMPLETION" value={`${totalCompletionRate}%`} color="text-green-400" />
                </div>

                {/* Categories Section */}
                <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 flex-1 overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold text-white">Categories</h2>
                        <button
                            onClick={() => setIsCategoryDialogOpen(true)}
                            className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1 rounded flex items-center gap-1 transition-colors border border-zinc-700/50"
                        >
                            <Plus size={12} /> Add
                        </button>
                    </div>
                    <div className="space-y-3">
                        {categories.map(cat => (
                            <CategoryItem
                                key={cat.id}
                                color={cat.color}
                                name={cat.name}
                                goal={cat.goal || 0}
                                progress={getCategoryProgress(cat.id)}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <TaskDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                onSave={(data) => {
                    addTask(data);
                    setIsDialogOpen(false);
                }}
            />

            <CategoryDialog
                isOpen={isCategoryDialogOpen}
                onClose={() => setIsCategoryDialogOpen(false)}
                onSave={handleAddCategory}
            />

            <TimeTrackerDialog
                isOpen={isTimeTrackerOpen}
                onClose={() => setIsTimeTrackerOpen(false)}
                onSave={handleTimeSave}
                taskTitle={activeTaskId ? tasks.find(t => t.id === activeTaskId)?.title : ''}
            />

            <FocusMode
                isOpen={isFocusModeOpen}
                onClose={() => setIsFocusModeOpen(false)}
            />

            <WeeklyReview
                isOpen={isWeeklyReviewOpen}
                onClose={() => setIsWeeklyReviewOpen(false)}
            />
        </div >
    );
}

function StatCard({ icon: Icon, label, value, color }) {
    return (
        <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/80 transition-all cursor-default group">
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-bold text-gray-500 tracking-wider uppercase group-hover:text-gray-400 transition-colors">{label}</span>
                <Icon size={14} className={cn(color, "opacity-70 group-hover:opacity-100 transition-opacity")} />
            </div>
            <div className={cn("text-2xl font-bold text-white", color)}>{value}</div>
        </div>
    );
}

function CategoryItem({ color, name, goal, progress }) {
    const percentage = goal > 0 ? Math.min((progress / goal) * 100, 100) : 0;

    return (
        <div className="group">
            <div className="flex items-center justify-between text-sm text-gray-400 hover:text-white transition-colors p-2 rounded-lg hover:bg-zinc-800/50 cursor-pointer">
                <div className="flex items-center gap-3">
                    <div className={cn("w-3 h-3 rounded-full shrink-0 shadow-[0_0_8px_rgba(0,0,0,0.5)]", color)} />
                    <span className="font-medium">{name}</span>
                </div>
                {goal > 0 && (
                    <span className="text-xs text-gray-500 font-mono">
                        {progress}/{goal}
                    </span>
                )}
            </div>
            {goal > 0 && (
                <div className="px-2 pb-2">
                    <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className={cn("h-full transition-all duration-500 rounded-full", color.replace('bg-', 'bg-').replace('text-', 'bg-'))}
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
