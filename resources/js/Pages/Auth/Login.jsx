import React, { useState } from 'react';

export function Login({ users }) {
    const [userId, setUserId] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('user_id', userId);
        formData.append('pin', pin);

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: formData,
            });

            if (response.redirected) {
                window.location.href = response.url;
            }
        } catch (error) {
            console.error('Login error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 w-full max-w-md">
                <h1 className="text-3xl font-bold text-white text-center mb-2">📦 Stock Opname</h1>
                <p className="text-white/60 text-center mb-6">Sistem Opname Modern</p>
                
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <select
                            className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-purple-500"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            required
                        >
                            <option value="">Pilih Crew</option>
                            {users?.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name} - {user.role === 'owner' ? '👑 Owner' : '👤 Crew'}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="mb-6">
                        <input
                            type="password"
                            placeholder="PIN (1234)"
                            className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-purple-500"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            required
                        />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:scale-105 transition-transform disabled:opacity-50"
                    >
                        {loading ? '⏳ Memproses...' : '🚀 Mulai Opname'}
                    </button>
                </form>
                
                <p className="text-white/40 text-center text-xs mt-4">Demo PIN: 1234</p>
            </div>
        </div>
    );
}

export default Login;