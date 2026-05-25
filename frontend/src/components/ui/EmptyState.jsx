import { ListTodo, Plus } from 'lucide-react';

const EmptyState = ({ hasFilters, onCreate }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
    <ListTodo className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
    <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">No tasks yet</h3>
    <p className="mt-2 text-sm text-slate-500">
      {hasFilters
        ? 'No tasks match your filters. Try adjusting search or filters.'
        : 'Create your first task to get started.'}
    </p>
    {!hasFilters && (
      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
      >
        <Plus className="h-4 w-4" />
        Create Task
      </button>
    )}
  </div>
);

export default EmptyState;
