import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function CategoryDialog({ isOpen, onClose, onSave }) {
    const [name, setName] = useState('');
    const [goal, setGoal] = useState(0);
    const [color, setColor] = useState('bg-blue-500');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ name, color, goal: parseInt(goal) || 0 });
        onClose();
        setName('');
        setGoal(0);
    };

    const colors = [
        { name: 'Blue', value: 'bg-blue-500' },
        { name: 'Green', value: 'bg-green-500' },
        { name: 'Red', value: 'bg-red-500' },
        { name: 'Orange', value: 'bg-orange-500' },
        { name: 'Pink', value: 'bg-pink-500' },
        { name: 'Purple', value: 'bg-purple-500' },
        { name: 'Yellow', value: 'bg-yellow-500' },
        { name: 'Cyan', value: 'bg-cyan-500' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-sm p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Add Category</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Category Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-zinc-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            placeholder="e.g., Learning"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Weekly Goal (Tasks)</label>
                        <input
                            type="number"
                            min="0"
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            className="w-full bg-zinc-800 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            placeholder="e.g., 5"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Color</label>
                        <div className="flex flex-wrap gap-2">
                            {colors.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => setColor(c.value)}
                                    className={`w-8 h-8 rounded-full ${c.value} transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-zinc-900 focus:ring-white ${color === c.value ? 'ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110' : ''}`}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                        >
                            Add
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
