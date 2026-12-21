
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import api from '../services/api';

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // EMAIL AND PASSWORD LOGIN
    const handleLogin = async (e) => {
        e.preventDefault();

        setError('');

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setError('Invalid email address. Please enter a valid email.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/login', {
                email: email.trim(),
                password
            });

            localStorage.setItem('token', response.data.token);
            navigate('/dashboard');

        } catch (err) {
            const message = err.response?.data?.message;

            if (message === 'Invalid credentials') {
                setError('Invalid email or password. Please try again.');
            } else {
                setError(message || 'Login failed. Please try again.');
            }

        } finally {
            setLoading(false);
        }
    };

    // GOOGLE LOGIN
    const handleGoogleLogin = async (credentialResponse) => {
        setError('');

        if (!credentialResponse.credential) {
            setError('Google sign-in failed. Please try again.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/auth/google', {
                credential: credentialResponse.credential
            });

            localStorage.setItem('token', response.data.token);

            navigate('/dashboard');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Google login failed. Please try again.'
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">

            <form
                onSubmit={handleLogin}
                className="w-full max-w-md rounded-2xl bg-slate-900 p-8 shadow-xl"
            >

                <h1 className="text-3xl font-bold text-white mb-2">
                    Welcome Back
                </h1>

                <p className="text-slate-400 mb-8">
                    Login to manage your tasks.
                </p>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-5">
                        <p className="text-red-400 text-sm">
                            {error}
                        </p>
                    </div>
                )}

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
                    autoComplete="current-password"
                    className="w-full mt-2 mb-6 rounded-lg bg-slate-800 p-3 text-white outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter your password"
                />

                {/* Login Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                    {loading ? 'Logging in...' : 'Login'}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 my-6">
                    <div className="flex-1 h-px bg-slate-700"></div>
                    <span className="text-slate-500 text-sm">OR</span>
                    <div className="flex-1 h-px bg-slate-700"></div>
                </div>

                {/* Google Login */}
                <div className="flex justify-center">
                    <GoogleLogin
                        onSuccess={handleGoogleLogin}
                        onError={() => {
                            setError('Google sign-in failed. Please try again.');
                        }}
                        theme="filled_black"
                        shape="rectangular"
                        width="320"
                    />
                </div>

                <p className="mt-6 text-center text-slate-400">
                    Don't have an account?{' '}

                    <Link
                        to="/register"
                        className="text-blue-400 hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </form>
        </div>
    );
}

export default Login;
