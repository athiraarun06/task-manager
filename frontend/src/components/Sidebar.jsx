import { CheckCircle2, Circle, LayoutDashboard, ListTodo } from 'lucide-react';

const Sidebar = ({ stats, statusFilter, onStatusFilter }) => {
  const navItems = [
    { label: 'All tasks', value: 'all', icon: ListTodo, count: stats.total },
    { label: 'Pending', value: 'Pending', icon: Circle, count: stats.pending },
    { label: 'In Progress', value: 'In Progress', icon: LayoutDashboard, count: stats.inProgress },
    { label: 'Completed', value: 'Completed', icon: CheckCircle2, count: stats.completed },
  ];

  return (
    <aside className="hidden w-56 shrink-0 lg:block">
      <nav className="sticky top-24 space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Views</p>
        {navItems.map((item) => {
          const active = statusFilter === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onStatusFilter(item.value)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  active ? 'bg-indigo-100 dark:bg-indigo-900' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
