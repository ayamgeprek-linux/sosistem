import React, { useState } from 'react';

export default function OwnerUpload() {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            alert('Pilih file terlebih dahulu!');
            return;
        }

        setUploading(true);
        setResult(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: formData,
            });
            const data = await response.json();
            if (data.success) {
                setResult({ success: true, count: data.count });
                setFile(null);
            } else {
                setResult({ success: false, error: data.error });
            }
        } catch (error) {
            setResult({ success: false, error: 'Gagal upload file!' });
        } finally {
            setUploading(false);
        }
    };

    const downloadTemplate = () => {
        window.location.href = '/api/download-template';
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
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            <span className="ml-2 text-xl font-semibold text-slate-800">Import Data</span>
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
                    <h1 className="text-2xl font-bold text-slate-800">Import Data Produk</h1>
                    <p className="text-slate-500 mt-1">Import data barang dari file Excel (.xlsx, .xls)</p>
                </div>

                {/* Template Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-lg font-semibold text-slate-800">Template Excel</h3>
                            <p className="text-slate-500 text-sm mt-1">Gunakan template berikut untuk import data</p>
                        </div>
                        <button onClick={downloadTemplate} className="px-4 py-2 border border-indigo-200 text-indigo-600 rounded-lg hover:bg-indigo-50 transition flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Download Template
                        </button>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-4 overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-2 text-slate-600 font-medium">nama_barang</th>
                                    <th className="text-left py-2 text-slate-600 font-medium">size</th>
                                    <th className="text-left py-2 text-slate-600 font-medium">barcode</th>
                                    <th className="text-left py-2 text-slate-600 font-medium">stock_awal</th>
                                    <th className="text-left py-2 text-slate-600 font-medium">harga</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-gray-100">
                                    <td className="py-2 text-slate-500">Indomie Goreng</td>
                                    <td className="py-2 text-slate-500">75g</td>
                                    <td className="py-2 text-slate-500">899123456</td>
                                    <td className="py-2 text-slate-500">100</td>
                                    <td className="py-2 text-slate-500">3500</td>
                                </tr>
                                <tr>
                                    <td className="py-2 text-slate-500">Pepsodent</td>
                                    <td className="py-2 text-slate-500">160g</td>
                                    <td className="py-2 text-slate-500">899123457</td>
                                    <td className="py-2 text-slate-500">50</td>
                                    <td className="py-2 text-slate-500">12000</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Upload Form */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <form onSubmit={handleSubmit}>
                        <div className="mb-6">
                            <label className="block text-slate-700 text-sm font-medium mb-2">
                                Pilih File Excel
                            </label>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-indigo-300 transition">
                                <input
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={(e) => setFile(e.target.files[0])}
                                    className="hidden"
                                    id="fileInput"
                                />
                                <label htmlFor="fileInput" className="cursor-pointer">
                                    <svg className="w-12 h-12 text-slate-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <p className="text-slate-600">
                                        {file ? file.name : 'Klik untuk pilih file atau drag & drop'}
                                    </p>
                                    <p className="text-slate-400 text-sm mt-1">Support .xlsx, .xls</p>
                                </label>
                            </div>
                        </div>

                        {result && (
                            <div className={`mb-4 p-3 rounded-lg ${result.success ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                {result.success ? `✓ Berhasil import ${result.count} barang!` : `✗ ${result.error}`}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={uploading || !file}
                            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {uploading ? (
                                <>
                                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Memproses...
                                </>
                            ) : (
                                'Upload & Import'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}