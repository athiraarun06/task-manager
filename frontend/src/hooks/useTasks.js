import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { taskAPI } from '../services/api';

export const useTasks = ({ search, statusFilter, priorityFilter, sort }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskAPI.getAll({
        search: search || undefined,
        status: statusFilter,
        priority: priorityFilter,
        sort,
      });
      setTasks(res.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, priorityFilter, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchTasks, 300);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const createTask = async (formData) => {
    const res = await taskAPI.create(formData);
    setTasks((prev) => [res.data.data, ...prev]);
    return res.data.data;
  };

  const updateTask = async (id, formData) => {
    const res = await taskAPI.update(id, formData);
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data.data : t)));
    return res.data.data;
  };

  const deleteTask = async (id) => {
    await taskAPI.delete(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const updateStatus = async (id, status) => {
    const res = await taskAPI.update(id, { status });
    setTasks((prev) => prev.map((t) => (t._id === id ? res.data.data : t)));
    return res.data.data;
  };

  return {
    tasks,
    loading,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    updateStatus,
  };
};
