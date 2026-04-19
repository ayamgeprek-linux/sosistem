import React, { useState, useEffect } from 'react';

export default function OwnerProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        size: '',
        barcode: '',
        stock_system: 0,
        price: 0,
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch('/api/products');
            const data = await response.json();
            setProducts(data.products || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: JSON.stringify(formData),
            });
            if (response.ok) {
                alert('Produk berhasil ditambahkan!');
                setShowModal(false);
                setFormData({ name: '', size: '', barcode: '', stock_system: 0, price: 0 });
                fetchProducts();
            }
        } catch (error) {
            console.error('Error saving product:', error);
        }
    };

    const handleDelete = async (id, name) => {
        if (confirm(`Hapus produk "${name}"?`)) {
            try {
                await fetch(`/api/products/${id}`, {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    },
                });
                alert('Produk dihapus!');
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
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
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">📦 Manajemen Barang</h1>
                        <p className="text-white/60">Kelola data barang</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setShowModal(true)} className="px-6 py-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:scale-105 transition">
                            + Tambah Barang
                        </button>
                        <button onClick={handleLogout} className="px-6 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                            🚪 Logout
                        </button>
                    </div>
                </div>

                {/* Products Table */}
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-5">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="border-b border-white/10">
                                <tr className="text-white/60 text-left">
                                    <th className="pb-3">Barcode</th>
                                    <th className="pb-3">Nama Barang</th>
                                    <th className="pb-3">Size</th>
                                    <th className="pb-3">Stok</th>
                                    <th className="pb-3">Harga</th>
                                    <th className="pb-3">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(product => (
                                    <tr key={product._id} className="border-b border-white/5">
                                        <td className="py-3 text-white/80 text-sm">{product.barcode || '-'}</td>
                                        <td className="py-3 text-white">{product.name}</td>
                                        <td className="py-3 text-white/80">{product.size}</td>
                                        <td className="py-3 text-white">{product.stock_system}</td>
                                        <td className="py-3 text-white/80">Rp {product.price?.toLocaleString()}</td>
                                        <td className="py-3">
                                            <button onClick={() => handleDelete(product._id, product.name)} className="text-red-400 hover:text-red-300 text-sm">
                                                🗑️ Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Back Button */}
                <div className="mt-4 text-center">
                    <button onClick={() => window.location.href = '/owner/dashboard'} className="text-white/60 hover:text-white">
                        ← Kembali ke Dashboard
                    </button>
                </div>
            </div>

            {/* Modal Tambah Produk */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
                    <div className="bg-white/10 backdrop-blur-xl rounded-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-white text-xl font-bold mb-4">Tambah Barang Baru</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-3">
                                <input type="text" placeholder="Nama Barang *" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                            </div>
                            <div className="mb-3">
                                <input type="text" placeholder="Size (contoh: 75g, M, L)" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.size} onChange={(e) => setFormData({...formData, size: e.target.value})} required />
                            </div>
                            <div className="mb-3">
                                <input type="text" placeholder="Barcode (opsional)" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.barcode} onChange={(e) => setFormData({...formData, barcode: e.target.value})} />
                            </div>
                            <div className="mb-3">
                                <input type="number" placeholder="Stok Awal" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.stock_system} onChange={(e) => setFormData({...formData, stock_system: parseInt(e.target.value)})} required />
                            </div>
                            <div className="mb-3">
                                <input type="number" placeholder="Harga" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={formData.price} onChange={(e) => setFormData({...formData, price: parseInt(e.target.value)})} />
                            </div>
                            <div className="flex gap-3 mt-4">
                                <button type="submit" className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold">Simpan</button>
                                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 rounded-xl bg-white/10 text-white">Batal</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}