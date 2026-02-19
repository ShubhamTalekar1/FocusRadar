import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause } from 'lucide-react';

export default function TimeTrackerDialog({ isOpen, onClose, onSave, taskTitle }) {
    const [mode, setMode] = useState('timer'); // 'timer' | 'manual'
    const [time, setTime] = useState(0); // in seconds
    const [isRunning, setIsRunning] = useState(false);
    const [manualMinutes, setManualMinutes] = useState('');

    const timerRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            // Reset state when opening
            setTime(0);
            setIsRunning(false);
            setManualMinutes('');
        }
        return () => clearInterval(timerRef.current);
    }, [isOpen]);

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(() => {
                setTime(prev => prev + 1);
            }, 1000);
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [isRunning]);

    if (!isOpen) return null;

    const formatTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    const handleManualAdd = () => {
        const minutes = parseInt(manualMinutes);
        if (!isNaN(minutes) && minutes > 0) {
            onSave(minutes * 60);
            onClose();
        }
    };

    const handleTimerSave = () => {
        onSave(time);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-sm p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Track Time</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="text-center mb-8">
                    <div className="text-6xl font-mono font-bold text-blue-500 mb-6 tracking-wider">
                        {formatTime(time)}
                    </div>

                    <button
                        onClick={() => setIsRunning(!isRunning)}
                        className={`w-full py-3 rounded-lg flex items-center justify-center gap-2 font-medium transition-all ${isRunning
                                ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-900/20'
                            }`}
                    >
                        {isRunning ? <><Pause size={20} /> Pause</> : <><Play size={20} /> Start</>}
                    </button>

                    {time > 0 && !isRunning && (
                        <button
                            onClick={handleTimerSave}
                            className="w-full mt-3 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
                        >
                            Save Session
                        </button>
                    )}
                </div>

                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-zinc-800"></div>
                    <span className="flex-shrink mx-4 text-gray-500 text-xs uppercase tracking-wider">Or add manually</span>
                    <div className="flex-grow border-t border-zinc-800"></div>
                </div>

                <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Minutes</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            value={manualMinutes}
                            onChange={(e) => setManualMinutes(e.target.value)}
                            placeholder="e.g., 30"
                            className="flex-1 bg-zinc-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 placeholder-gray-600"
                        />
                        <button
                            onClick={handleManualAdd}
                            disabled={!manualMinutes}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
                        >
                            Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
