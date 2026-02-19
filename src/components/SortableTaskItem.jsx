import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check, Clock, Pencil, Trash2, Timer, Flame, GripVertical } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppContext } from '../context/AppContext';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function SortableTaskItem({ task, openTimeTracker }) {
    const { toggleTask, deleteTask, getCategory } = useAppContext();
    const category = getCategory(task.categoryId);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : 1,
    };

    const formatTotalTime = (seconds) => {
        if (!seconds) return '0m';
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) return `${hours}h ${minutes}m`;
        return `${minutes}m`;
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                "bg-zinc-900/50 border p-4 rounded-xl transition-all group animate-in slide-in-from-bottom-2 duration-300 relative overflow-hidden mb-3",
                task.completed ? "border-zinc-800 opacity-60" : "border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900",
                isDragging ? "shadow-2xl border-blue-500/50 bg-zinc-800" : ""
            )}
        >
            {/* Drag Handle */}
            <div {...attributes} {...listeners} className="absolute left-2 top-1/2 -translate-y-1/2 p-2 cursor-grab text-zinc-700 hover:text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <GripVertical size={16} />
            </div>

            {/* Hover Actions */}
            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                {!task.completed && (
                    <button
                        onClick={() => openTimeTracker(task.id)}
                        className="p-1.5 bg-purple-500/10 text-purple-400 hover:bg-purple-500 hover:text-white rounded-lg transition-colors"
                        title="Track time"
                    >
                        <Clock size={16} />
                    </button>
                )}
                <button className="p-1.5 bg-zinc-800 text-gray-400 hover:text-white rounded-lg transition-colors">
                    <Pencil size={16} />
                </button>
                <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1.5 bg-zinc-800 text-red-400 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"
                >
                    <Trash2 size={16} />
                </button>
            </div>

            <div className="flex items-start gap-3 pl-8"> {/* Added padding for drag handle */}
                <button
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                        "mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 shrink-0",
                        task.completed
                            ? "bg-blue-600 border-blue-600 text-white scale-100"
                            : "border-gray-600 text-transparent hover:border-blue-500 hover:bg-blue-600/10"
                    )}
                >
                    <Check size={14} className={cn("transition-opacity duration-200", task.completed ? "opacity-100" : "opacity-0")} />
                </button>
                <div className="flex-1 min-w-0">
                    <h3 className={cn("text-white font-medium transition-all text-lg leading-tight", task.completed && "line-through text-gray-500")}>
                        {task.title}
                    </h3>

                    {task.description && !task.completed && (
                        <p className="text-gray-500 text-sm mt-1 line-clamp-1">{task.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                        <span className={cn("px-2.5 py-1 rounded-md font-medium flex items-center gap-1.5", category.textColor, category.bgLight)}>
                            <div className={cn("w-2 h-2 rounded-full", category.color)} />
                            {category.name}
                        </span>

                        <span className={cn(
                            "px-2.5 py-1 rounded-md uppercase font-bold tracking-wider",
                            task.priority === 'high' ? "text-red-400 bg-red-400/10" :
                                task.priority === 'medium' ? "text-orange-400 bg-orange-400/10" :
                                    "text-green-400 bg-green-400/10"
                        )}>
                            {task.priority}
                        </span>

                        <span className="text-gray-500 flex items-center gap-1.5 bg-zinc-800/50 px-2.5 py-1 rounded-md">
                            <Timer size={12} />
                            {task.date}
                        </span>

                        {task.timeTracked > 0 && (
                            <span className="text-blue-400 flex items-center gap-1.5 bg-blue-500/10 px-2.5 py-1 rounded-md">
                                <Clock size={12} />
                                {formatTotalTime(task.timeTracked)}
                            </span>
                        )}

                        {task.isHabit && (task.streak || 0) > 0 && (
                            <span className="text-orange-400 flex items-center gap-1.5 bg-orange-500/10 px-2.5 py-1 rounded-md font-bold">
                                <Flame size={12} fill="currentColor" />
                                {task.streak}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
