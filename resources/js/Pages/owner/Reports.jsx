import React, { useState } from 'react';

export default function OwnerReports() {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        crew_id: 'all',
        report_type: 'full',
        format: 'pdf'
    });
    const [generating, setGenerating] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGenerating(true);

        try {
            const response = await fetch('/api/reports/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify(formData),
            });
            
            if (formData.format === 'pdf' || formData.format === 'excel') {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_${formData.date}.${formData.format === 'pdf' ? 'pdf' : 'xlsx'}`;
                a.click();
                window.URL.revokeObjectURL(url);
            } else {
                const data = await response.json();
                if (data.redirect) {
                    window.open(data.redirect, '_blank');
                }
            }
        } catch (error) {
            console.error('Error generating report:', error);
            alert('Gagal generate laporan');
        } finally {
            setGenerating(false);
        }
    };

    const handleLogout = async () => {
        const response = await fetch('/api/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
            },
        });
        const data = await response.json();
        if (data.redirect) {
            window.location.href = data.redirect;
        }
    };

    return (
        <div className="min-h-screen bg-slate-100">
            {/* Navbar */}
            <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <button onClick={() => window.location.href = '/owner/dashboard'} className="mr-4 text-slate-400 hover:text-slate-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="ml-2 text-xl font-semibold text-slate-800">Laporan</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-slate-600">Owner</span>
                            <button onClick={handleLogout} className="px-4 py-2 text-sm text-slate-600 hover:text-red-600 transition">
                                Keluar
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">Generate Laporan</h1>
                    <p className="text-slate-500 mt-1">Buat laporan stock opname dalam berbagai format</p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-slate-700 text-sm font-medium mb-2">
                                    Tanggal Opname
                                </label>
                                <input
                                    type="date"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={formData.date}
                                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-slate-700 text-sm font-medium mb-2">
                                    Filter Crew
                                </label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={formData.crew_id}
                                    onChange={(e) => setFormData({...formData, crew_id: e.target.value})}
                                >
                                    <option value="all">Semua Crew</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-700 text-sm font-medium mb-2">
                                    Tipe Laporan
                                </label>
                                <select
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    value={formData.report_type}
                                    onChange={(e) => setFormData({...formData, report_type: e.target.value})}
                                >
                                    <option value="full">Laporan Lengkap (Semua Barang)</option>
                                    <option value="discrepancy">Hanya Barang dengan Selisih Stok</option>
                                    <option value="missing">Hanya Barang Belum Di-Scan</option>
                                    <option value="damaged">Barang Bermasalah (dengan Note)</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-700 text-sm font-medium mb-3">
                                    Format Ekspor
                                </label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="format"
                                            value="pdf"
                                            checked={formData.format === 'pdf'}
                                            onChange={(e) => setFormData({...formData, format: e.target.value})}
                                            className="w-4 h-4 text-indigo-600"
                                        />
                                        <span className="text-slate-600">PDF</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="format"
                                            value="excel"
                                            checked={formData.format === 'excel'}
                                            onChange={(e) => setFormData({...formData, format: e.target.value})}
                                            className="w-4 h-4 text-indigo-600"
                                        />
                                        <span className="text-slate-600">Excel</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="format"
                                            value="print"
                                            checked={formData.format === 'print'}
                                            onChange={(e) => setFormData({...formData, format: e.target.value})}
                                            className="w-4 h-4 text-indigo-600"
                                        />
                                        <span className="text-slate-600">Print / Cetak</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={generating}
                            className="w-full mt-6 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {generating ? (
                                <>
                                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Memproses...
                                </>
                            ) : (
                                'Generate Laporan'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}