import { useState } from "react";
import {
    ChartColumn,
    CircleAlert,
    Users,
    Building2,
    ScrollText,
    ShieldCheck,

} from 'lucide-react'
import OverviewTab from '../components/OverviewTab';
import UsersTab from '../components/UsersTab';
import DepartmentsTab from '../components/DepartmentsTab';
import IncidentsTab from '../components/IncidentsTab';
import AuditLogTab from '../components/AuditLogTab';

const TABS  = [
    { id: 'overview', label: 'Overview', icon: ChartColumn },
    { id: 'incidents', label: 'Incidents', icon: CircleAlert},
    { id: 'users', label: 'Users',icon: Users},
    { id: 'departments', label: 'Departments', icon: Building2},
    { id: 'audit', label: 'Audit Logs', icon: ScrollText},
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function AdminWorkspacePage() {
    const [activeTab, setActiveTab] = useState<TabId>('overview');
    const [selectedDepartment, setSelectedDepartment] = useState('Pharmacy');

    const showDepartmentIncidents = (department: string) => {
        setSelectedDepartment(department);
        setActiveTab('incidents');
    };

    return (
        <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <p className = "text-xs font-bold uppercase tracking-widest text-blue-800">
                    Enterprise governance
                </p>
                <h1 className = "text-3xl font-extrabold text-slate-900">Admin Workspace</h1>
                <p className = "text-sm text-slate-500">
                    Cross-department oversight, security, and operational governance.
                </p> 
            </div>
            <span className = "inline-flex w-fit items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-800">
                <ShieldCheck size={16}/>   
                Admin controls active
            </span>
        </header>

        <nav aria-label="Admin workspace sections" className ="flex gap-2 overflow-x-auto border-b border-slate-200 pb-3" >
            {TABS.map(({ id, label, icon: Icon }) => (
                <button
                    key={id}
                    type="button"
                    aria-current={activeTab === id ? 'page' : undefined}
                    className={`flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                        activeTab === id
                            ? 'bg-blue-900 text-white'
                            : 'text-slate-500 hover:bg-slate-100'
                    }`}
                    onClick={() => setActiveTab(id)}
                >
                    <Icon size={16} />
                    {label}
                </button>
            ))}
        </nav>
        {activeTab === 'overview' && (
            <OverviewTab onViewDepartmentIncidents={showDepartmentIncidents} />
        )}
        {activeTab === 'incidents' && (
            <IncidentsTab
                selectedDepartment={selectedDepartment}
                onDepartmentChange={setSelectedDepartment}
            />
        )}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'departments' && <DepartmentsTab />}
        {activeTab === 'audit' && <AuditLogTab />}
        </div>

    );
}
