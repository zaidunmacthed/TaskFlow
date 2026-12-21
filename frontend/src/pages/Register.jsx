
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        setError('');

        // Validate name
        if (!name.trim()) {
            setError('Please enter your name.');
            return;
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setError('Invalid email address. Please enter a valid email.');
            return;
        }

        // Validate password
        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        setLoading(true);

        try {
            await api.post('/auth/register', {
                name: name.trim(),
                email: email.trim(),
                password
            });

            navigate('/');

        } catch (err) {
            const message = err.response?.data?.message;

            if (message?.toLowerCase().includes('already')) {
                setError('This email is already registered.');
            } else {
                setError(message || 'Registration failed. Please try again.');
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">

            <form
                onSubmit={handleRegister}
                className="w-full max-w-md rounded-2xl bg-slate-900 p-8 shadow-xl"
            >

                <h1 className="text-3xl font-bold text-white mb-2">
                    Create Account
                </h1>

                <p className="text-slate-400 mb-8">
                    Start organizing your work.
                </p>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-5">
                        <p className="text-red-400 text-sm">
                            {error}
                        </p>
                    </div>
                )}

                {/* Name */}
                <label className="text-slate-300">
                    Name
                </label>

                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full mt-2 mb-5 rounded-lg bg-slate-800 p-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your name"
                />

                {/* Email */}
                <label className="text-slate-300">
                    Email
                </label>

                <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full mt-2 mb-5 rounded-lg bg-slate-800 p-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="you@example.com"
                />

                {/* Password */}
                <label className="text-slate-300">
                    Password
                </label>

                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className="w-full mt-2 mb-6 rounded-lg bg-slate-800 p-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Create a password"
                />

                {/* Register Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                    {loading ? 'Creating account...' : 'Register'}
                </button>

                <p className="mt-6 text-center text-slate-400">
                    Already have an account?{' '}

                    <Link
                        to="/"
                        className="text-blue-400 hover:underline"
                    >
                        Login
                    </Link>
                </p>

            </form>
        </div>
    );
}

export default Register;