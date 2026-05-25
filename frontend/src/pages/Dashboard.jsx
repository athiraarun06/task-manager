import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, ListTodo, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import TaskForm from '../components/TaskForm';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import { useTasks } from '../hooks/useTasks';

const Dashboard = () => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sort, setSort] = useState('latest');

  const { tasks, loading, createTask, updateTask, deleteTask, updateStatus } = useTasks({
    search,
    statusFilter,
    priorityFilter,
    sort,
  });

  const stats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    return { total: tasks.length, pending, inProgress, completed };
  }, [tasks]);

  const hasFilters = Boolean(search || statusFilter !== 'all' || priorityFilter !== 'all');

  const handleCreateOrUpdate = async (formData) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, formData);
        toast.success('Task updated');
      } else {
        await createTask(formData);
        toast.success('Task created');
      }
      setFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus(id, status);
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar
        darkMode={darkMode}
        onToggleDark={() => {
          const next = !darkMode;
          setDarkMode(next);
          document.documentElement.classList.toggle('dark', next);
          localStorage.setItem('darkMode', String(next));
        }}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your tasks with search, filters, and quick status updates.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total', value: stats.total, icon: ListTodo, color: 'text-indigo-600' },
            { label: 'Pending', value: stats.pending, icon: Circle, color: 'text-amber-600' },
            { label: 'In Progress', value: stats.inProgress, icon: ListTodo, color: 'text-blue-600' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-600' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-8">
          <Sidebar stats={stats} statusFilter={statusFilter} onStatusFilter={setStatusFilter} />

          <div className="min-w-0 flex-1 space-y-6">
            <TaskFilters
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              priorityFilter={priorityFilter}
              onPriorityChange={setPriorityFilter}
              sort={sort}
              onSortChange={setSort}
            />

            {loading ? (
              <div className="flex justify-center py-20">
                <Spinner />
              </div>
            ) : tasks.length === 0 ? (
              <EmptyState hasFilters={hasFilters} onCreate={openCreate} />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                {tasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <TaskForm
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialTask={editingTask}
        loading={submitting}
      />
    </div>
  );
};

export default Dashboard;
