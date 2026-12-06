import type {LucideIcon} from 'lucide-react';

interface StatCardProps {
    label: string;
    value: number;
    icon: LucideIcon;
}

export default function StatCard({ label, value, icon: Icon }: StatCardProps) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-600">

        <span className="text-sm font-medium">{label}</span>
        <Icon size={20} aria-hidden="true" />
        </div>
        <p className="mt-2 text-4xl font-extrabold text-slate-900">{value}</p>
        </div>
    )   
}