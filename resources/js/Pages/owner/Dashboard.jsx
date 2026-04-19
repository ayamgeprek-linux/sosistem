import React, { useState, useEffect } from 'react';

export default function OwnerDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch('/api/owner/dashboard-data', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
            });
            const result = await response.json();
            setData(result);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        const response = await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
            },
        });
        const result = await response.json();
        if (result.redirect) {
            window.location.href = result.redirect;
        }
    };

    const navigateTo = (path) => {
        window.location.href = path;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">👑 Dashboard</h1>
                        <p className="text-white/60">Selamat datang, Kepala Toko</p>
                    </div>
                    <button onClick={handleLogout} className="px-6 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                        🚪 Logout
                    </button>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">{data?.totalProducts || 0}</div>
                        <div className="text-white/60 text-sm mt-1">Total Barang</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">{data?.totalScanned || 0}</div>
                        <div className="text-white/60 text-sm mt-1">Barang Ter-Scan</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-center">
                        <div className="text-3xl font-bold text-red-400">{data?.missingCount || 0}</div>
                        <div className="text-white/60 text-sm mt-1">Belum Di-Scan</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">{data?.totalCrews || 0}</div>
                        <div className="text-white/60 text-sm mt-1">Crew Aktif</div>
                    </div>
                </div>

                {/* Crew Stats Table */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5 mb-6">
                    <h3 className="text-white font-bold mb-3">👥 Statistik per Crew</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b border-white/10">
                                <tr className="text-white/60 text-left">
                                    <th className="pb-3">Crew</th>
                                    <th className="pb-3">Progress</th>
                                    <th className="pb-3">Scanned</th>
                                    <th className="pb-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data?.crewStats?.map(crew => (
                                    <tr key={crew.id} className="border-b border-white/5">
                                        <td className="py-3 text-white font-medium">{crew.name}</td>
                                        <td className="py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-32 bg-white/20 rounded-full h-2">
                                                    <div 
                                                        className="bg-gradient-to-r from-indigo-500 to-pink-500 h-2 rounded-full"
                                                        style={{ width: `${crew.progress}%` }}
                                                    />
                                                </div>
                                                <span className="text-white/60 text-xs">{crew.progress}%</span>
                                            </div>
                                        </td>
                                        <td className="py-3 text-white">{crew.scanned_count} / {crew.target_count}</td>
                                        <td className="py-3">
                                            {crew.is_active ? (
                                                <span className="text-green-400 text-sm">🟢 Aktif</span>
                                            ) : (
                                                <span className="text-yellow-400 text-sm">🟡 Istirahat</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Menu */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button onClick={() => navigateTo('/owner/products')} className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 text-center hover:scale-105 transition">
                        <div className="text-3xl mb-2">📦</div>
                        <div className="text-white">Manajemen Barang</div>
                    </button>
                    <button onClick={() => navigateTo('/owner/upload')} className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 text-center hover:scale-105 transition">
                        <div className="text-3xl mb-2">📤</div>
                        <div className="text-white">Upload Excel</div>
                    </button>
                    <button onClick={() => navigateTo('/owner/reports')} className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 text-center hover:scale-105 transition">
                        <div className="text-3xl mb-2">📄</div>
                        <div className="text-white">Laporan</div>
                    </button>
                    <button className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 text-center hover:scale-105 transition">
                        <div className="text-3xl mb-2">📊</div>
                        <div className="text-white">Statistik</div>
                    </button>
                </div>
            </div>
        </div>
    );
}