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
            
            if (formData.format === 'pdf') {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_${formData.date}.pdf`;
                a.click();
            } else if (formData.format === 'excel') {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_${formData.date}.xlsx`;
                a.click();
            } else {
                const data = await response.json();
                if (data.redirect) {
                    window.open(data.redirect, '_blank');
                }
            }
        } catch (error) {
            console.error('Error generating report:', error);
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
        <div className="min-h-screen p-4">
            <div className="max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">📄 Laporan & Ekspor</h1>
                        <p className="text-white/60">Generate laporan stok opname</p>
                    </div>
                    <button onClick={handleLogout} className="px-6 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                        🚪 Logout
                    </button>
                </div>

                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
                    <h3 className="text-white font-bold text-lg mb-4">📊 Generate Laporan Baru</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label className="text-white/80 text-sm block mb-1">📅 Tanggal Opname</label>
                            <input type="date" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} required />
                        </div>

                        <div className="mb-4">
                            <label className="text-white/80 text-sm block mb-1">👥 Filter Crew</label>
                            <select className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.crew_id} onChange={(e) => setFormData({...formData, crew_id: e.target.value})}>
                                <option value="all">Semua Crew</option>
                            </select>
                        </div>

                        <div className="mb-4">
                            <label className="text-white/80 text-sm block mb-1">📋 Tipe Laporan</label>
                            <select className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.report_type} onChange={(e) => setFormData({...formData, report_type: e.target.value})}>
                                <option value="full">Laporan Lengkap (Semua Barang)</option>
                                <option value="discrepancy">Hanya Barang dengan Selisih Stok</option>
                                <option value="missing">Hanya Barang Belum Di-Scan</option>
                                <option value="damaged">Barang Bermasalah (dengan Note)</option>
                            </select>
                        </div>

                        <div className="mb-6">
                            <label className="text-white/80 text-sm block mb-1">📁 Format Ekspor</label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2 text-white">
                                    <input type="radio" name="format" value="pdf" checked={formData.format === 'pdf'} onChange={(e) => setFormData({...formData, format: e.target.value})} />
                                    PDF
                                </label>
                                <label className="flex items-center gap-2 text-white">
                                    <input type="radio" name="format" value="excel" checked={formData.format === 'excel'} onChange={(e) => setFormData({...formData, format: e.target.value})} />
                                    Excel
                                </label>
                                <label className="flex items-center gap-2 text-white">
                                    <input type="radio" name="format" value="print" checked={formData.format === 'print'} onChange={(e) => setFormData({...formData, format: e.target.value})} />
                                    Print / Cetak
                                </label>
                            </div>
                        </div>

                        <button type="submit" disabled={generating} className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold disabled:opacity-50">
                            {generating ? '⏳ Memproses...' : '🚀 Generate Laporan'}
                        </button>
                    </form>
                </div>

                <div className="mt-4 text-center">
                    <button onClick={() => window.location.href = '/owner/dashboard'} className="text-white/60 hover:text-white">
                        ← Kembali ke Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}