import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { subDays, format, isSameDay, parseISO } from 'date-fns';
import { Activity } from 'lucide-react';

export default function AnalyticsView() {
    const { activityLog } = useAppContext();

    // Generate last 7 days data
    // We want the last 7 days ending today
    const data = Array.from({ length: 7 }).map((_, i) => {
        const date = subDays(new Date(), 6 - i);
        const count = activityLog.filter(log =>
            log.action === 'completed' &&
            isSameDay(parseISO(log.timestamp), date)
        ).length;

        return {
            name: format(date, 'EEE'), // Mon, Tue...
            fullDate: format(date, 'MMM d, yyyy'),
            count
        };
    });

    return (
        <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-800/50 backdrop-blur-sm relative overflow-hidden group mb-6">
            <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -ml-16 -mt-16 pointer-events-none"></div>
            <h2 className="text-lg font-semibold mb-4 text-white flex items-center gap-2 relative z-10">
                <Activity size={18} className="text-blue-500" />
                Weekly Activity
            </h2>
            <div className="h-48 w-full relative z-10">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <XAxis
                            dataKey="name"
                            stroke="#52525b"
                            tick={{ fill: '#71717a', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                            itemStyle={{ color: '#3b82f6' }}
                            cursor={{ fill: '#27272a', opacity: 0.4 }}
                            labelStyle={{ color: '#a1a1aa' }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={index === 6 ? '#3b82f6' : '#27272a'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
