import React, { useState } from 'react';

export default function Login({ users }) {
    const [userId, setUserId] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('user_id', userId);
        formData.append('pin', pin);

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: formData,
            });

            const data = await response.json();
            
            if (data.redirect) {
                window.location.href = data.redirect;
            } else if (data.error) {
                setError(data.error);
            }
        } catch (error) {
            setError('Terjadi kesalahan. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const userList = users && users.length > 0 ? users : [];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-gray-200 p-4">
            <div className="w-full max-w-md">
                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 mt-4">Stock Opname</h1>
                    <p className="text-slate-500 text-sm mt-1">Sistem Manajemen Stok Terintegrasi</p>
                </div>

                {/* Form Card */}
                <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-8 border border-white/20">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 mb-6 text-sm text-center">
                            {error}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit}>
                        <div className="mb-5">
                            <label className="block text-slate-700 text-sm font-medium mb-2">
                                Pilih Karyawan
                            </label>
                            <select
                                className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                required
                            >
                                <option value="">-- Pilih Karyawan --</option>
                                {userList.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} • {user.role === 'owner' ? 'Owner' : 'Staff'}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-slate-700 text-sm font-medium mb-2">
                                PIN Akses
                            </label>
                            <input
                                type="password"
                                placeholder="Masukkan PIN Anda"
                                className="w-full px-4 py-3 rounded-xl bg-white border border-gray-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                required
                            />
                        </div>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold hover:from-indigo-700 hover:to-indigo-800 transition shadow-md disabled:opacity-50"
                        >
                            {loading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>
                    
                    <p className="text-slate-400 text-center text-xs mt-6">
                        PIN demo: 1234 untuk semua akun
                    </p>
                </div>
            </div>
        </div>
    );
}