import React, { useState, useEffect } from 'react';

export default function OwnerDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeCrews, setActiveCrews] = useState([]);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        // Cek apakah mobile
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        fetchData();
        const interval = setInterval(fetchData, 30000);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', checkMobile);
        };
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
            setActiveCrews(result.crewStats?.filter(c => c.is_active) || []);
        } catch (error) {
            console.error('Error:', error);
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
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-gray-500">Memuat data...</div>
            </div>
        );
    }

    const overallProgress = data?.totalProducts > 0 
        ? Math.round((data.totalScanned / data.totalProducts) * 100) 
        : 0;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header - Responsive */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="px-4 py-3 sm:px-6 sm:py-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-lg sm:text-xl font-semibold text-gray-800">Stock Opname</h1>
                                <p className="text-xs text-gray-500">Kepala Toko</p>
                            </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3">
                            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-2 py-1.5 sm:px-3">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                <span className="text-xs sm:text-sm text-gray-600">{activeCrews.length} Crew Aktif</span>
                            </div>
                            <button onClick={handleLogout} className="px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 transition">
                                Keluar
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="p-4 sm:p-6 lg:p-8">
                {/* Welcome Card - Responsive */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-4 sm:p-6 mb-6 text-white">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div>
                            <h2 className="text-lg sm:text-xl font-bold">Selamat Datang</h2>
                            <p className="text-indigo-100 text-xs sm:text-sm mt-1">Ringkasan stock opname hari ini</p>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl sm:text-3xl font-bold">{overallProgress}%</div>
                            <div className="text-indigo-200 text-xs">Progress</div>
                        </div>
                    </div>
                    <div className="mt-3 bg-indigo-500/30 rounded-full h-2 overflow-hidden">
                        <div className="bg-white h-2 rounded-full transition-all" style={{ width: `${overallProgress}%` }} />
                    </div>
                </div>

                {/* Stat Cards - Grid responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Total Produk</p>
                                <p className="text-xl sm:text-2xl font-bold text-gray-800">{data?.totalProducts || 0}</p>
                            </div>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Discan</p>
                                <p className="text-xl sm:text-2xl font-bold text-emerald-600">{data?.totalScanned || 0}</p>
                            </div>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Belum</p>
                                <p className="text-xl sm:text-2xl font-bold text-amber-600">{data?.missingCount || 0}</p>
                            </div>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-xs sm:text-sm">Crew</p>
                                <p className="text-xl sm:text-2xl font-bold text-gray-800">{data?.totalCrews || 0}</p>
                            </div>
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Crew Performance Table - Scroll horizontal di mobile */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-800">Performa Karyawan</h3>
                        <p className="text-gray-500 text-xs mt-1">Progress stock opname per karyawan</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[500px]">
                            <thead className="bg-gray-50">
                                <tr className="text-gray-600 text-left text-xs sm:text-sm">
                                    <th className="px-3 sm:px-6 py-2 sm:py-3 font-medium">Karyawan</th>
                                    <th className="px-3 sm:px-6 py-2 sm:py-3 font-medium">Progress</th>
                                    <th className="px-3 sm:px-6 py-2 sm:py-3 font-medium">Discan</th>
                                    <th className="px-3 sm:px-6 py-2 sm:py-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data?.crewStats?.map(crew => (
                                    <tr key={crew.id} className="hover:bg-gray-50 transition">
                                        <td className="px-3 sm:px-6 py-2 sm:py-3 text-gray-800 font-medium text-sm sm:text-base">{crew.name}</td>
                                        <td className="px-3 sm:px-6 py-2 sm:py-3">
                                            <div className="flex items-center gap-2 sm:gap-3">
                                                <div className="flex-1 max-w-[100px] sm:max-w-[150px] bg-gray-200 rounded-full h-1.5 sm:h-2">
                                                    <div className="bg-indigo-600 h-1.5 sm:h-2 rounded-full" style={{ width: `${crew.progress}%` }} />
                                                </div>
                                                <span className="text-xs sm:text-sm text-gray-600">{crew.progress}%</span>
                                            </div>
                                        </td>
                                        <td className="px-3 sm:px-6 py-2 sm:py-3 text-gray-600 text-sm sm:text-base">{crew.scanned_count} / {crew.target_count}</td>
                                        <td className="px-3 sm:px-6 py-2 sm:py-3">
                                            {crew.is_active ? (
                                                <span className="inline-flex items-center gap-1 text-emerald-600 text-xs sm:text-sm">
                                                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                                    Aktif
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-gray-400 text-xs sm:text-sm">
                                                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-400 rounded-full"></span>
                                                    Tidak
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Menu Grid - Responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                    <button onClick={() => navigateTo('/owner/products')} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 text-left hover:shadow-md transition active:bg-gray-50">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-2 sm:mb-3">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                        </div>
                        <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Manajemen Barang</h4>
                        <p className="text-gray-400 text-xs hidden sm:block mt-1">Tambah, edit, hapus</p>
                    </button>
                    
                    <button onClick={() => navigateTo('/owner/upload')} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 text-left hover:shadow-md transition active:bg-gray-50">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-100 rounded-lg flex items-center justify-center mb-2 sm:mb-3">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                        </div>
                        <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Upload Excel</h4>
                        <p className="text-gray-400 text-xs hidden sm:block mt-1">Import data massal</p>
                    </button>
                    
                    <button onClick={() => navigateTo('/owner/reports')} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 text-left hover:shadow-md transition active:bg-gray-50">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-2 sm:mb-3">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Laporan</h4>
                        <p className="text-gray-400 text-xs hidden sm:block mt-1">PDF / Excel</p>
                    </button>
                    
                    <button onClick={() => navigateTo('/owner/statistics')} className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 text-left hover:shadow-md transition active:bg-gray-50">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-2 sm:mb-3">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                        <h4 className="font-semibold text-gray-800 text-sm sm:text-base">Statistik</h4>
                        <p className="text-gray-400 text-xs hidden sm:block mt-1">Analisis data</p>
                    </button>
                </div>
            </div>
        </div>
    );
}