import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, RotateCcw, Check, SkipForward, Maximize2, Minimize2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAppContext } from '../context/AppContext';
import JSConfetti from 'js-confetti';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function FocusMode({ isOpen, onClose }) {
    const { tasks, toggleTask, updateTask } = useAppContext();
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const jsConfettiRef = useRef(null);

    useEffect(() => {
        if (!jsConfettiRef.current) {
            jsConfettiRef.current = new JSConfetti();
        }
    }, []);

    // Constants for timer modes
    const MODES = {
        focus: { label: 'Focus', time: 25 * 60, color: 'text-blue-500', bg: 'bg-blue-500', ring: 'stroke-blue-500' },
        shortBreak: { label: 'Short Break', time: 5 * 60, color: 'text-green-500', bg: 'bg-green-500', ring: 'stroke-green-500' },
        longBreak: { label: 'Long Break', time: 15 * 60, color: 'text-purple-500', bg: 'bg-purple-500', ring: 'stroke-purple-500' },
    };

    // Derived values
    const currentTask = tasks.find(t => t.id === selectedTaskId);
    const progress = ((MODES[mode].time - timeLeft) / MODES[mode].time) * 100;

    // Timer Logic
    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(prev => prev - 1);
                // Also update timeTracked for the task if in focus mode
                if (mode === 'focus' && selectedTaskId) {
                    updateTask(selectedTaskId, {
                        timeTracked: (currentTask?.timeTracked || 0) + 1
                    });
                }
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            // Optionally play sound here
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft, mode, selectedTaskId, currentTask, updateTask]);

    // Handle Mode Change
    const switchMode = (newMode) => {
        setMode(newMode);
        setTimeLeft(MODES[newMode].time);
        setIsActive(false);
    };

    // Formatting Time
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-center animate-in fade-in duration-300">
            {/* Background Ambience */}
            <div className={`absolute inset-0 opacity-10 blur-3xl transition-colors duration-1000 ${MODES[mode].bg}`}></div>

            {/* Header Controls */}
            <div className="absolute top-6 right-6 flex items-center gap-4 z-10">
                <button onClick={toggleFullscreen} className="text-gray-400 hover:text-white transition-colors">
                    {isFullscreen ? <Minimize2 size={24} /> : <Maximize2 size={24} />}
                </button>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="relative z-10 flex flex-col items-center w-full max-w-md px-6">
                {/* Mode Switcher */}
                <div className="flex bg-zinc-900/50 p-1 rounded-full mb-12 backdrop-blur-sm border border-zinc-800">
                    {Object.keys(MODES).map((m) => (
                        <button
                            key={m}
                            onClick={() => switchMode(m)}
                            className={cn(
                                "px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
                                mode === m ? `${MODES[m].bg} text-white shadow-lg` : "text-gray-400 hover:text-white"
                            )}
                        >
                            {MODES[m].label}
                        </button>
                    ))}
                </div>

                {/* Timer Display */}
                <div className="relative mb-12 group">
                    {/* SVG Ring */}
                    <svg className="w-80 h-80 transform -rotate-90">
                        <circle
                            cx="160"
                            cy="160"
                            r="140"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-zinc-800"
                        />
                        <circle
                            cx="160"
                            cy="160"
                            r="140"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 140}
                            strokeDashoffset={2 * Math.PI * 140 * (1 - progress / 100)}
                            className={cn("transition-all duration-1000 ease-linear", MODES[mode].color)}
                            strokeLinecap="round"
                        />
                    </svg>

                    {/* Time Text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className={cn("text-8xl font-bold tracking-tighter tabular-nums text-white")}>
                            {formatTime(timeLeft)}
                        </div>
                        <div className={cn("text-sm font-medium uppercase tracking-widest mt-2", MODES[mode].color)}>
                            {isActive ? 'Business Time' : 'Ready to Focus?'}
                        </div>
                    </div>
                </div>

                {/* Task Selection */}
                <div className="w-full mb-8">
                    {!selectedTaskId ? (
                        <div className="text-center">
                            <p className="text-gray-500 mb-4">Select a task to work on</p>
                            <div className="flex flex-wrap justify-center gap-2">
                                {tasks.filter(t => !t.completed).slice(0, 3).map(t => (
                                    <button
                                        key={t.id}
                                        onClick={() => setSelectedTaskId(t.id)}
                                        className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-sm border border-zinc-700 transition-colors"
                                    >
                                        {t.title}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-xl flex items-center justify-between backdrop-blur-sm">
                            <div>
                                <div className="text-xs text-blue-500 font-bold uppercase tracking-wider mb-1">Currently Focusing on</div>
                                <div className="text-white font-medium text-lg">{currentTask?.title}</div>
                            </div>
                            <button
                                onClick={() => setSelectedTaskId(null)}
                                className="text-gray-500 hover:text-white transition-colors"
                            >
                                Change
                            </button>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => {
                            setIsActive(false);
                            setTimeLeft(MODES[mode].time);
                        }}
                        className="p-4 rounded-full bg-zinc-800 text-gray-400 hover:bg-zinc-700 hover:text-white transition-colors"
                    >
                        <RotateCcw size={24} />
                    </button>

                    <button
                        onClick={() => setIsActive(!isActive)}
                        className={cn(
                            "p-8 rounded-full shadow-2xl transition-all transform hover:scale-105 active:scale-95",
                            isActive ? "bg-zinc-800 text-white border border-zinc-700" : "bg-blue-600 text-white hover:bg-blue-500"
                        )}
                    >
                        {isActive ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-1" />}
                    </button>

                    {selectedTaskId && (
                        <button
                            onClick={() => {
                                toggleTask(selectedTaskId);
                                jsConfettiRef.current?.addConfetti();
                                setSelectedTaskId(null);
                                setIsActive(false);
                            }}
                            className="p-4 rounded-full bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white transition-colors border border-green-500/20"
                            title="Complete Task"
                        >
                            <Check size={24} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
