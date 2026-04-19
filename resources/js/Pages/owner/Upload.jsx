import React, { useState } from 'react';

export default function OwnerUpload() {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            alert('Pilih file terlebih dahulu!');
            return;
        }

        setUploading(true);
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
                alert(`Berhasil import ${data.count} barang!`);
                setFile(null);
            }
        } catch (error) {
            alert('Gagal upload file!');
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
        <div className="min-h-screen p-4">
            <div className="max-w-2xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">📤 Upload Data Barang</h1>
                        <p className="text-white/60">Import data barang dari file Excel</p>
                    </div>
                    <button onClick={handleLogout} className="px-6 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                        🚪 Logout
                    </button>
                </div>

                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
                    {/* Template Info */}
                    <div className="bg-blue-500/20 rounded-xl p-4 mb-6">
                        <p className="text-blue-300 text-sm font-medium mb-2">📌 Template Excel:</p>
                        <table className="text-blue-300/80 text-xs w-full">
                            <thead>
                                <tr className="border-b border-blue-400/30">
                                    <th className="text-left py-1">nama_barang</th>
                                    <th className="text-left py-1">size</th>
                                    <th className="text-left py-1">barcode</th>
                                    <th className="text-left py-1">stock_awal</th>
                                    <th className="text-left py-1">harga</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td className="py-1">Indomie Goreng</td>
                                    <td className="py-1">75g</td>
                                    <td className="py-1">899123456</td>
                                    <td className="py-1">100</td>
                                    <td className="py-1">3500</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-6">
                            <label className="text-white block mb-2">Pilih File Excel (.xlsx, .xls)</label>
                            <input type="file" accept=".xlsx,.xls" onChange={(e) => setFile(e.target.files[0])} className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" required />
                        </div>

                        <div className="flex gap-3">
                            <button type="button" onClick={downloadTemplate} className="px-6 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition">
                                📥 Download Template
                            </button>
                            <button type="submit" disabled={uploading} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold disabled:opacity-50">
                                {uploading ? '⏳ Mengupload...' : '🚀 Upload & Import'}
                            </button>
                        </div>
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