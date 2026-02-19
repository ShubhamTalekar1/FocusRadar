import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_CATEGORIES } from '../constants';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);



export const AppProvider = ({ children }) => {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('focus-radar-tasks');
        return saved ? JSON.parse(saved) : [
            { id: '1', title: 'Gym', categoryId: 'health', priority: 'low', date: '21/2/2026', completed: true, description: '', isHabit: true, isRecurring: false, timeTracked: 0, streak: 5, lastCompletedDate: '2026-02-20' },
            { id: '2', title: 'Write something for her', categoryId: 'relationship', priority: 'high', date: '20/2/2026', completed: false, description: 'Surprise letter', isHabit: false, isRecurring: false, timeTracked: 0, streak: 0, lastCompletedDate: null },
            { id: '3', title: 'Review budget', categoryId: 'finances', priority: 'medium', date: '19/2/2026', completed: true, description: '', isHabit: false, isRecurring: true, timeTracked: 0, streak: 0, lastCompletedDate: null },
        ];


    });

    const [categories, setCategories] = useState(() => {
        const saved = localStorage.getItem('focus-radar-categories');
        return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
    });

    const [userStats, setUserStats] = useState(() => {
        const saved = localStorage.getItem('focus-radar-user-stats');
        return saved ? JSON.parse(saved) : { points: 0, level: 1, xp: 0, nextLevelXp: 100 };
    });

    const [activityLog, setActivityLog] = useState(() => {
        const saved = localStorage.getItem('focus-radar-activity-log');
        return saved ? JSON.parse(saved) : [];
    });



    useEffect(() => {
        localStorage.setItem('focus-radar-tasks', JSON.stringify(tasks));
    }, [tasks]);

    useEffect(() => {
        localStorage.setItem('focus-radar-categories', JSON.stringify(categories));
    }, [categories]);

    useEffect(() => {
        localStorage.setItem('focus-radar-user-stats', JSON.stringify(userStats));
    }, [userStats]);

    useEffect(() => {
        localStorage.setItem('focus-radar-activity-log', JSON.stringify(activityLog));
    }, [activityLog]);



    const addTask = (task) => {
        setTasks(prev => [...prev, {
            ...task,
            id: uuidv4(),
            completed: false,
            description: task.description || '',
            isHabit: task.isHabit || false,
            isRecurring: task.isRecurring || false,
            timeTracked: 0,
            streak: 0,
            lastCompletedDate: null
        }]);
    };

    const updateTask = (id, data) => {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
    };

    const toggleTask = (id) => {
        setTasks(prev => prev.map(t => {
            if (t.id === id) {
                const newCompleted = !t.completed;
                let newStreak = t.streak || 0;
                let newLastDate = t.lastCompletedDate;

                // XP Logic
                if (newCompleted) {
                    addXp(t.isHabit ? 15 : 10); // More XP for habits

                    // Streak Logic for Habits
                    if (t.isHabit) {
                        const today = new Date().toISOString().split('T')[0];
                        if (newLastDate !== today) {
                            newStreak += 1;
                            newLastDate = today;
                        }
                    }

                    // Log Activity
                    setActivityLog(prev => [...prev, {
                        id: uuidv4(),
                        taskId: t.id,
                        action: 'completed',
                        timestamp: new Date().toISOString()
                    }]);
                } else {
                    // Undo XP if unchecked (optional, keeps it simple)
                    // streak logic complicates undoing, so we leave as is for now or simple decrement
                }

                return { ...t, completed: newCompleted, streak: newStreak, lastCompletedDate: newLastDate };
            }
            return t;
        }));
    };

    const addXp = (amount) => {
        setUserStats(prev => {
            const newXp = prev.xp + amount;
            let newLevel = prev.level;
            let newNextLevelXp = prev.nextLevelXp;

            if (newXp >= prev.nextLevelXp) {
                newLevel += 1;
                newNextLevelXp = Math.floor(newNextLevelXp * 1.5); // Increase requirement by 50%
            }

            return { ...prev, xp: newXp, level: newLevel, nextLevelXp: newNextLevelXp, points: prev.points + amount };
        });
    };

    const deleteTask = (id) => {
        setTasks(prev => prev.filter(t => t.id !== id));
    };

    const reorderTasks = (activeId, overId) => {
        setTasks(prev => {
            const oldIndex = prev.findIndex(t => t.id === activeId);
            const newIndex = prev.findIndex(t => t.id === overId);

            if (oldIndex !== -1 && newIndex !== -1) {
                const newTasks = [...prev];
                const [movedTask] = newTasks.splice(oldIndex, 1);
                newTasks.splice(newIndex, 0, movedTask);
                return newTasks;
            }
            return prev;
        });
    };

    // Smart Reminders
    useEffect(() => {
        if ("Notification" in window) {
            Notification.requestPermission();
        }

        const checkReminders = () => {
            if (Notification.permission !== "granted") return;

            const now = new Date();
            tasks.forEach(task => {
                if (!task.completed && task.dueTime) {
                    const [hours, minutes] = task.dueTime.split(':').map(Number);
                    const dueDate = new Date();
                    dueDate.setHours(hours, minutes, 0);

                    // If due within 15 minutes and not already notified (simple check)
                    const diff = dueDate - now;
                    if (diff > 0 && diff <= 15 * 60 * 1000) {
                        new Notification("FocusRadar Reminder", {
                            body: `"${task.title}" is due soon!`,
                            icon: "/vite.svg"
                        });
                    }
                }
            });
        };

        const interval = setInterval(checkReminders, 60000); // Check every minute
        return () => clearInterval(interval);
    }, [tasks]);

    const addCategory = (category) => {
        setCategories(prev => [...prev, { ...category, id: uuidv4(), goal: 0 }]);
    };

    const updateCategory = (id, updates) => {
        setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    };

    const resetData = () => {
        if (window.confirm("Are you sure you want to reset all data? This cannot be undone.")) {
            localStorage.clear();
            window.location.reload();
        }
    };

    const getCategory = (id) => categories.find(c => c.id === id) || DEFAULT_CATEGORIES[0];

    return (
        <AppContext.Provider value={{
            tasks,

            categories,
            userStats,
            activityLog,

            addTask,
            updateTask,

            toggleTask,
            deleteTask,
            toggleTask,
            deleteTask,
            reorderTasks,
            addCategory,
            updateCategory,
            resetData,
            getCategory
        }}>
            {children}
        </AppContext.Provider>
    );
};
