import { useEffect, useState } from 'react';
import api from '../services/api';
import Toast from '../components/Toast';

function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [sortBy, setSortBy] = useState('newest');
    const [toast, setToast] = useState({
        message: '',
        type: 'success'
    });

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const tasksPerPage = 5;

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
    };

    const fetchTasks = async () => {
        try {
            const response = await api.get('/tasks');
            setTasks(response.data.tasks || []);
        } catch (err) {
            setError('Could not load tasks. Please login again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setDueDate('');
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const taskData = {
            title,
            description,
            priority,
            dueDate: dueDate || undefined
        };

        try {
            if (editingId) {
                await api.put(`/tasks/${editingId}`, taskData);
            } else {
                await api.post('/tasks', taskData);
            }

            showToast(
                editingId ? 'Task updated successfully!' : 'Task created successfully!',
                'success'
            );

            resetForm();
            await fetchTasks();
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
            showToast('Something went wrong!', 'error');
        }
    };

    const handleEdit = (task) => {
        setEditingId(task._id);
        setTitle(task.title);
        setDescription(task.description || '');
        setPriority(task.priority || 'medium');
        setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleStatusChange = async (task, status) => {
        try {
            await api.put(`/tasks/${task._id}`, { status });

            showToast('Task status updated!', 'success');

            await fetchTasks();
        } catch (err) {
            setError('Could not update task status.');
            showToast('Could not update task status!', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        try {
            await api.delete(`/tasks/${id}`);

            showToast('Task deleted successfully!', 'success');

            await fetchTasks();
        } catch (err) {
            setError('Could not delete task.');
            showToast('Could not delete task!', 'error');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/';
    };

    const completedTasks = tasks.filter(t => t.status === 'completed').length;

    const completionPercentage = tasks.length === 0
        ? 0
        : Math.round((completedTasks / tasks.length) * 100);

    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;

    // Search and filter tasks
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === 'all' || task.status === statusFilter;

        const matchesPriority =
            priorityFilter === 'all' || task.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    // Sort tasks
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (sortBy === 'priority') {
            const priorityOrder = {
                high: 3,
                medium: 2,
                low: 1
            };

            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }

        if (sortBy === 'dueDate') {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return new Date(a.dueDate) - new Date(b.dueDate);
        }

        if (sortBy === 'newest') {
            return new Date(b.createdAt) - new Date(a.createdAt);
        }

        return 0;
    });

    // Pagination calculations
    const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

    const indexOfLastTask = currentPage * tasksPerPage;
    const indexOfFirstTask = indexOfLastTask - tasksPerPage;

    const currentTasks = sortedTasks.slice(
        indexOfFirstTask,
        indexOfLastTask
    );

    // Reset to page 1 when search or filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, priorityFilter]);

    // Keep the current page valid if tasks are deleted
    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(Math.max(totalPages, 1));
        }
    }, [currentPage, totalPages]);

    return (
        <div className="min-h-screen bg-[#09090f] text-white flex">
            <Toast
                message={toast.message}
                type={toast.type}
                onClose={() => setToast({ message: '', type: 'success' })}
            />

            {/* Sidebar */}
            <aside className="hidden md:flex w-64 bg-[#101019] border-r border-white/5 p-6 flex-col fixed h-screen">
                <h1 className="text-2xl font-bold mb-12">
                    <span className="text-violet-500">Task</span>Flow.
                </h1>

                <p className="text-xs text-slate-500 uppercase mb-4 tracking-widest">
                    Workspace
                </p>

                <div className="bg-violet-600/15 text-violet-400 p-3 rounded-xl font-medium">
                    ◈ Dashboard
                </div>

                <div className="mt-auto">
                    <div className="border-t border-white/10 pt-5">
                        <p className="text-sm text-slate-400 mb-4">
                            Manage your productivity
                        </p>
                        <button
                            onClick={handleLogout}
                            className="w-full text-left text-red-400 hover:bg-red-500/10 p-3 rounded-xl transition"
                        >
                            ↪ Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-5 md:p-10 max-w-[1600px]">

                {/* Header */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <p className="text-slate-500 text-sm mb-2">
                            WORKSPACE / OVERVIEW
                        </p>
                        <h2 className="text-3xl font-bold">
                            Dashboard
                        </h2>
                        <p className="text-slate-400 mt-2">
                            Manage your tasks and stay productive.
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="md:hidden bg-red-500/10 text-red-400 px-4 py-2 rounded-xl"
                    >
                        Logout
                    </button>
                </header>

                {/* Statistics */}
                <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
                    <StatCard title="Total Tasks" value={tasks.length} color="violet" />
                    <StatCard title="Pending" value={pendingTasks} color="yellow" />
                    <StatCard title="In Progress" value={inProgressTasks} color="blue" />
                    <StatCard title="Completed" value={completedTasks} color="green" />
                </section>

                {/* Task Completion Progress */}
                <div className="bg-[#101019] border border-white/5 rounded-2xl p-6 mb-10">

                    <div className="flex justify-between items-center mb-4">
                        <div>
                            <h3 className="text-lg font-semibold">Overall Progress</h3>
                            <p className="text-sm text-slate-500 mt-1">
                                Keep going! You're making progress.
                            </p>
                        </div>

                        <span className="text-2xl font-bold text-green-400">
                            {completionPercentage}%
                        </span>
                    </div>

                    <div className="w-full bg-[#252535] rounded-full h-3 overflow-hidden">
                        <div
                            className="bg-green-500 h-3 rounded-full transition-all duration-700"
                            style={{ width: `${completionPercentage}%` }}
                        />
                    </div>

                    <p className="text-sm text-slate-400 mt-3">
                        {completedTasks} of {tasks.length} tasks completed
                    </p>
                </div>

                {/* Create Task */}
                <section className="bg-[#101019] border border-white/5 rounded-2xl p-6 mb-10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold">
                            {editingId ? 'Edit Task' : 'Create New Task'}
                        </h3>
                        <span className="text-violet-400 text-sm">✦ New task</span>
                    </div>

                    {error && (
                        <p className="text-red-400 bg-red-500/10 p-3 rounded-lg mb-4">
                            {error}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="What needs to be done?"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            required
                            className="w-full bg-[#191925] border border-white/5 rounded-xl p-4 outline-none focus:border-violet-500 transition"
                        />

                        <textarea
                            placeholder="Add a description..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows="3"
                            className="w-full bg-[#191925] border border-white/5 rounded-xl p-4 outline-none focus:border-violet-500 transition"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <select
                                value={priority}
                                onChange={e => setPriority(e.target.value)}
                                className="bg-[#191925] border border-white/5 rounded-xl p-4 outline-none"
                            >
                                <option value="low">Low Priority</option>
                                <option value="medium">Medium Priority</option>
                                <option value="high">High Priority</option>
                            </select>

                            <input
                                type="date"
                                value={dueDate}
                                onChange={e => setDueDate(e.target.value)}
                                className="bg-[#191925] border border-white/5 rounded-xl p-4 outline-none"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="submit"
                                className="bg-violet-600 hover:bg-violet-500 px-7 py-3 rounded-xl font-semibold transition"
                            >
                                {editingId ? 'Update Task' : '+ Add Task'}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-xl"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {/* Task List */}
                <section>
                    <div className="flex flex-col lg:flex-row justify-between gap-5 mb-6">
                        <div>
                            <h3 className="text-2xl font-bold">Your Tasks</h3>
                            <p className="text-slate-500 text-sm mt-1">
                                {filteredTasks.length} tasks found
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="bg-[#101019] border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-violet-500 w-full lg:w-72"
                            />

                            {/* Sorting */}
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="bg-[#101019] border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-violet-500"
                            >
                                <option value="newest">Newest First</option>
                                <option value="priority">High Priority First</option>
                                <option value="dueDate">Earliest Due Date</option>
                            </select>

                            {/* Priority Filter */}
                            <select
                                value={priorityFilter}
                                onChange={e => setPriorityFilter(e.target.value)}
                                className="bg-[#101019] border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-violet-500"
                            >
                                <option value="all">All Priorities</option>
                                <option value="high">High Priority</option>
                                <option value="medium">Medium Priority</option>
                                <option value="low">Low Priority</option>
                            </select>
                        </div>
                    </div>

                    {/* Status Filters */}
                    <div className="flex flex-wrap gap-2 mb-6">
                        {[
                            ['all', 'All'],
                            ['pending', 'Pending'],
                            ['in-progress', 'In Progress'],
                            ['completed', 'Completed']
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                onClick={() => setStatusFilter(value)}
                                className={`px-5 py-2 rounded-xl text-sm transition ${
                                    statusFilter === value
                                        ? 'bg-violet-600 text-white'
                                        : 'bg-[#151520] text-slate-400 hover:bg-[#20202e]'
                                }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <p className="text-slate-400">Loading tasks...</p>
                    ) : filteredTasks.length === 0 ? (
                        <div className="bg-[#101019] border border-white/5 rounded-2xl p-10 text-center">
                            <p className="text-3xl mb-3">✦</p>
                            <h4 className="font-semibold text-lg">No tasks found</h4>
                            <p className="text-slate-500 mt-2">
                                Try another search or create a new task.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                                {currentTasks.map(task => (
                                    <div
                                        key={task._id}
                                        className="bg-[#101019] border border-white/5 hover:border-violet-500/40 rounded-2xl p-6 transition duration-300"
                                    >
                                        <div className="flex justify-between items-start gap-3">
                                            <h4 className="text-lg font-bold break-words">
                                                {task.title}
                                            </h4>

                                            <span className={`text-xs px-3 py-1 rounded-full capitalize shrink-0 ${
                                                task.priority === 'high'
                                                    ? 'bg-red-500/15 text-red-400'
                                                    : task.priority === 'low'
                                                    ? 'bg-green-500/15 text-green-400'
                                                    : 'bg-yellow-500/15 text-yellow-400'
                                            }`}>
                                                {task.priority}
                                            </span>
                                        </div>

                                        <p className="text-slate-400 text-sm mt-3 mb-6 min-h-10">
                                            {task.description || 'No description'}
                                        </p>

                                        <label className="text-xs text-slate-500 uppercase tracking-wider">
                                            Task Status
                                        </label>

                                        <select
                                            value={task.status}
                                            onChange={e => handleStatusChange(task, e.target.value)}
                                            className="w-full mt-2 mb-4 bg-[#191925] border border-white/5 rounded-xl p-3 outline-none"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="completed">Completed</option>
                                        </select>

                                        {task.dueDate && (
                                            <p className="text-xs text-slate-500 mb-4">
                                                Due: {new Date(task.dueDate).toLocaleDateString()}
                                            </p>
                                        )}

                                        <div className="flex gap-3 pt-4 border-t border-white/5">
                                            <button
                                                onClick={() => handleEdit(task)}
                                                className="flex-1 bg-violet-600/15 text-violet-400 hover:bg-violet-600 hover:text-white py-2 rounded-xl transition"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => handleDelete(task._id)}
                                                className="flex-1 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white py-2 rounded-xl transition"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-3 mt-8">
                                    <button
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="px-4 py-2 rounded-lg bg-[#151520] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-violet-600 transition"
                                    >
                                        Previous
                                    </button>

                                    <span className="text-slate-400 text-sm">
                                        Page {currentPage} of {totalPages}
                                    </span>

                                    <button
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="px-4 py-2 rounded-lg bg-[#151520] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-violet-600 transition"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </section>

                <footer className="text-center text-slate-600 text-sm mt-16">
                    Built with React & Node.js · TaskFlow
                </footer>
            </main>
        </div>
    );
}

function StatCard({ title, value, color }) {
    const colors = {
        violet: 'text-violet-400',
        yellow: 'text-yellow-400',
        blue: 'text-blue-400',
        green: 'text-green-400'
    };

    return (
        <div className="bg-[#101019] border border-white/5 rounded-2xl p-5 hover:border-white/20 transition">
            <p className="text-slate-500 text-sm">{title}</p>
            <h3 className={`text-3xl font-bold mt-3 ${colors[color]}`}>
                {value}
            </h3>
        </div>
    );
}

export default Dashboard;