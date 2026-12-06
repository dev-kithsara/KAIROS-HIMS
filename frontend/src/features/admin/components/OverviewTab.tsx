import { useState } from 'react';
import {
    Activity,
    Building2,
    ChevronRight,
    CircleAlert,
    RefreshCw,
    ShieldAlert,
    Users,
} from 'lucide-react';

import StatCard from './StatCard';
import DepartmentSummaryDialog from './DepartmentSummaryDialog';
import { mockDepartments, mockIncidents, mockStats } from '../mock/adminMockData';

interface OverviewTabProps {
  onViewDepartmentIncidents: (department: string) => void;
}

export default function OverviewTab({ onViewDepartmentIncidents }: OverviewTabProps) {
    const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
    const cards = [
        { label: 'Total Incidents', value: mockStats.totalIncidents, icon: CircleAlert },
        { label: 'Open' , value: mockStats.openIncidents, icon: Activity },
        { label: 'Critical', value: mockStats.criticalIncidents, icon: ShieldAlert },
        { label: 'Active Users', value: mockStats.activeUsers, icon: Users },
        { label: 'Departments', value: mockStats.departments, icon: Building2 },
    ];

    const departmentOrder = [
        'Pharmacy',
        'Intensive Care Unit (ICU)',
        'Facilities',
        'Cardiology',
        'Surgery',
        'Emergency Department',
    ];
    const departmentsWithIncidents = mockDepartments
        .filter((dept) => dept.incidentCount > 0)
        .sort((left, right) => departmentOrder.indexOf(left.name) - departmentOrder.indexOf(right.name));

    return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">Operational overview</h2>
        <button
          type="button"
          aria-label="Refresh overview"
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Incidents by department</h3>
        <p className="text-sm text-slate-500">
          Select a department to view its incident summary.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {departmentsWithIncidents.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDepartment(dept.name)}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-4 text-left hover:bg-slate-100"
            >
              <span className="font-semibold text-slate-800">{dept.name}</span>
              <span className="flex items-center gap-3">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-800">
                  {dept.incidentCount}
                </span>
                <ChevronRight size={16} className="text-slate-400" />
              </span>
            </button>
          ))}
        </div>
      </section>
      {selectedDepartment && (
        <DepartmentSummaryDialog
          department={selectedDepartment}
          incidents={mockIncidents.filter((incident) => incident.department === selectedDepartment)}
          onClose={() => setSelectedDepartment(null)}
          onViewIncidents={() => {
            onViewDepartmentIncidents(selectedDepartment);
            setSelectedDepartment(null);
          }}
        />
      )}
    </div>
  );

}