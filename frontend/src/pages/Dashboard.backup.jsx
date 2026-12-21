
import { useEffect, useState } from 'react';
import api from '../services/api';

function Dashboard() {
    console.log("DASHBOARD IS RUNNING!");

    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingId, setEditingId] = useState(null);

    // Fetch all tasks
    const fetchTasks = async () => {
        try {
            const response = await api.get('/tasks');
            setTasks(response.data.tasks || []);
        } catch (err) {
            console.error("FETCH TASKS ERROR:", err);
            console.error("ERROR RESPONSE:", err.response?.data);
            setError('Could not load tasks. Please login again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    // Create or update task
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

            setTitle('');
            setDescription('');
            setPriority('medium');
            setDueDate('');
            setEditingId(null);

            await fetchTasks();
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong.');
        }
    };

    // Edit task
    const handleEdit = (task) => {
        setEditingId(task._id);
        setTitle(task.title);
        setDescription(task.description || '');
        setPriority(task.priority || 'medium');
        setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Change task status
    const handleStatusChange = async (task, status) => {
        try {
            await api.put(`/tasks/${task._id}`, { status });
            await fetchTasks();
        } catch (err) {
            setError('Could not update task status.');
        }
    };

    // Delete task
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) {
            return;
        }

        try {
            await api.delete(`/tasks/${id}`);
            await fetchTasks();
        } catch (err) {
            setError('Could not delete task.');
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/';
    };

    // Calculate statistics
    const completedTasks = tasks.filter(
        task => task.status === 'completed'
    ).length;

    const pendingTasks = tasks.filter(
        task => task.status === 'pending'
    ).length;

    const inProgressTasks = tasks.filter(
        task => task.status === 'in-progress'
    ).length;

    // Calculate completion percentage
    const completionPercentage = tasks.length === 0
        ? 0
        : Math.round((completedTasks / tasks.length) * 100);

    // Debugging output
    console.log({
        total: tasks.length,
        completed: completedTasks,
        percentage: completionPercentage
    });

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">

            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold">
                        Task Manager
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Organize your work. Get things done.
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-500 px-5 py-2 rounded-lg"
                >
                    Logout
                </button>
            </header>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">

                <StatCard title="Total Tasks" value={tasks.length} />
                <StatCard title="Pending" value={pendingTasks} />
                <StatCard title="In Progress" value={inProgressTasks} />
                <StatCard title="Completed" value={completedTasks} />

            </div>

            {/* Task Completion Progress */}
            <div className="bg-[#101019] border border-white/5 rounded-2xl p-6 mb-10">

                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h3 className="text-lg font-semibold">
                            Overall Progress
                        </h3>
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

            {/* Create Task Form */}
            <section className="bg-slate-900 rounded-2xl p-6 mb-10">

                <h2 className="text-xl font-semibold mb-6">
                    {editingId ? 'Edit Task' : 'Create New Task'}
                </h2>

                {error && (
                    <p className="text-red-400 mb-4">{error}</p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        type="text"
                        placeholder="Task title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="w-full bg-slate-800 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <textarea
                        placeholder="Task description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full bg-slate-800 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                        rows="3"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="bg-slate-800 rounded-lg p-3"
                        >
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="high">High Priority</option>
                        </select>

                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="bg-slate-800 rounded-lg p-3"
                        />

                    </div>

                    <div className="flex gap-3">

                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-lg font-semibold"
                        >
                            {editingId ? 'Update Task' : 'Add Task'}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    setTitle('');
                                    setDescription('');
                                    setPriority('medium');
                                    setDueDate('');
                                }}
                                className="bg-slate-700 px-6 py-3 rounded-lg"
                            >
                                Cancel
                            </button>
                        )}

                    </div>
                </form>
            </section>

            {/* Task List */}
            <section>

                <h2 className="text-2xl font-bold mb-6">
                    Your Tasks
                </h2>

                {loading ? (
                    <p className="text-slate-400">Loading tasks...</p>
                ) : tasks.length === 0 ? (
                    <p className="text-slate-400 bg-slate-900 p-6 rounded-xl">
                        No tasks yet. Create your first task!
                    </p>
                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

                        {tasks.map((task) => (

                            <div
                                key={task._id}
                                className="bg-slate-900 rounded-xl p-6 border border-slate-800"
                            >

                                <div className="flex justify-between items-start gap-3">

                                    <h3 className="text-lg font-bold break-words">
                                        {task.title}
                                    </h3>

                                    <span className={`text-xs px-3 py-1 rounded-full ${
                                        task.priority === 'high'
                                            ? 'bg-red-500/20 text-red-400'
                                            : task.priority === 'low'
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                        {task.priority}
                                    </span>

                                </div>

                                <p className="text-slate-400 mt-3 mb-5">
                                    {task.description || 'No description'}
                                </p>

                                <label className="text-sm text-slate-400">
                                    Status
                                </label>

                                <select
                                    value={task.status}
                                    onChange={(e) =>
                                        handleStatusChange(task, e.target.value)
                                    }
                                    className="w-full mt-2 mb-4 bg-slate-800 rounded-lg p-2"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>

                                {task.dueDate && (
                                    <p className="text-sm text-slate-400 mb-4">
                                        Due: {new Date(task.dueDate).toLocaleDateString()}
                                    </p>
                                )}

                                <div className="flex gap-3">

                                    <button
                                        onClick={() => handleEdit(task)}
                                        className="flex-1 bg-blue-600 hover:bg-blue-500 py-2 rounded-lg"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(task._id)}
                                        className="flex-1 bg-red-600 hover:bg-red-500 py-2 rounded-lg"
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>
                )}
            </section>

        </div>
    );
}

function StatCard({ title, value }) {
    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <p className="text-slate-400">{title}</p>
            <h2 className="text-3xl font-bold mt-2">{value}</h2>
        </div>
    );
}

export default Dashboard;
