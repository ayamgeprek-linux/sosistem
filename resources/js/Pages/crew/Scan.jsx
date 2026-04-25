import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function CrewScan() {
    const [stats, setStats] = useState({
        scanned: 0,
        remaining: 0,
        total: 0,
        percentage: 0
    });
    const [recentScans, setRecentScans] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [physicalStock, setPhysicalStock] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const scannerRef = useRef(null);

    useEffect(() => {
        loadData();
        initScanner();
        return () => {
            if (scannerRef.current?.isScanning) {
                scannerRef.current.stop();
            }
        };
    }, []);

    const loadData = async () => {
        try {
            const response = await fetch('/scan-data', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
            });
            const data = await response.json();
            if (data.success) {
                setStats({
                    scanned: data.scannedCount || 0,
                    remaining: data.remainingCount || 0,
                    total: data.totalProducts || 0,
                    percentage: data.progress || 0
                });
                setRecentScans(data.recentScans || []);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    const initScanner = () => {
        if (scannerRef.current?.isScanning) {
            scannerRef.current.stop();
        }
        
        scannerRef.current = new Html5Qrcode("scanner");
        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        scannerRef.current.start(
            { facingMode: "environment" },
            config,
            (decodedText) => {
                scannerRef.current.stop();
                findProductByBarcode(decodedText);
            },
            (error) => console.log(error)
        ).catch(err => console.log(err));
    };

    const findProductByBarcode = async (barcode) => {
        try {
            const response = await fetch(`/api/product/by-barcode/${barcode}`);
            const data = await response.json();
            if (data.success && data.product) {
                console.log('Product found by barcode:', data.product);
                showScanForm(data.product);
            } else {
                alert('Barang tidak ditemukan!');
                initScanner();
            }
        } catch (error) {
            console.error(error);
            alert('Terjadi kesalahan');
            initScanner();
        }
    };

    const searchProducts = async (query) => {
        if (query.length < 2) {
            setSearchResults([]);
            return;
        }
        try {
            const response = await fetch(`/api/products/search?q=${query}`);
            const data = await response.json();
            console.log('Search results:', data.products);
            setSearchResults(data.products || []);
        } catch (error) {
            console.error(error);
        }
    };

    const showScanForm = (product) => {
        console.log('Product selected for form:', product);
        console.log('Product ID:', product._id);
        setCurrentProduct(product);
        setPhysicalStock('');
        setNote('');
        setShowForm(true);
    };

    const saveScan = async () => {
        if (!physicalStock) {
            alert('Masukkan jumlah stok fisik!');
            return;
        }

        if (!currentProduct || !currentProduct._id) {
            alert('Product ID tidak valid!');
            console.error('Invalid product:', currentProduct);
            return;
        }

        console.log('Saving scan with product_id:', currentProduct._id);
        console.log('Stock physical:', physicalStock);
        console.log('Note:', note);

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('product_id', currentProduct._id);
            formData.append('stock_physical', physicalStock);
            formData.append('note', note);

            const response = await fetch('/scan-save', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: formData,
            });

            const data = await response.json();
            console.log('Response from server:', data);

            if (response.ok && data.success) {
                // Update stats langsung dari response
                setStats({
                    scanned: data.scanned_count,
                    remaining: data.remaining_count,
                    total: data.total_products,
                    percentage: data.progress
                });
                
                // Tambah scan baru ke riwayat
                const newScan = {
                    _id: Date.now(),
                    product: {
                        name: currentProduct.name,
                        size: currentProduct.size
                    },
                    stock_physical: physicalStock,
                    note: note,
                    created_at: new Date().toISOString()
                };
                setRecentScans(prev => [newScan, ...prev].slice(0, 10));
                
                alert(data.message);
                closeForm();
            } else {
                alert(data.error || 'Gagal menyimpan!');
            }
        } catch (error) {
            console.error('Error saving scan:', error);
            alert('Terjadi kesalahan!');
        } finally {
            setLoading(false);
        }
    };

    const closeForm = () => {
        setShowForm(false);
        setCurrentProduct(null);
        setTimeout(() => initScanner(), 500);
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
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <span className="text-xl font-semibold text-gray-800">Stock Opname</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <div className="text-sm font-medium text-gray-800">Staff Operasional</div>
                                <div className="text-xs text-gray-500">Shift Hari Ini</div>
                            </div>
                            <button onClick={handleLogout} className="px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 transition">
                                Keluar
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Welcome Card */}
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-6 mb-6 text-white">
                    <h1 className="text-xl font-bold">Selamat Bekerja</h1>
                    <p className="text-indigo-100 text-sm mt-1">Lakukan stock opname dengan scan barcode produk</p>
                </div>

                {/* Stats Card */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Total Produk</p>
                                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                            </div>
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Sudah Discan</p>
                                <p className="text-2xl font-bold text-emerald-600">{stats.scanned}</p>
                            </div>
                            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Belum Discan</p>
                                <p className="text-2xl font-bold text-amber-600">{stats.remaining}</p>
                            </div>
                            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scanner Card */}
                {!showForm && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-1 h-6 bg-indigo-600 rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-800">Scan Barcode</h2>
                        </div>
                        <div className="text-center">
                            <div id="scanner" className="w-full max-w-sm mx-auto rounded-xl overflow-hidden shadow-lg bg-black"></div>
                            <p className="text-gray-500 mt-4 text-sm">Arahkan kamera ke barcode produk</p>
                        </div>
                    </div>
                )}

                {/* Manual Search */}
                {!showForm && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-1 h-6 bg-gray-400 rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-800">Cari Manual</h2>
                        </div>
                        <input
                            type="text"
                            placeholder="Ketik nama atau barcode produk..."
                            className="w-full px-4 py-2.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            value={searchQuery}
                            onChange={(e) => { setSearchQuery(e.target.value); searchProducts(e.target.value); }}
                        />
                        {searchResults.length > 0 && (
                            <div className="mt-3 border border-gray-100 rounded-lg overflow-hidden">
                                {searchResults.map(product => (
                                    <div key={product._id} className="p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition" onClick={() => showScanForm(product)}>
                                        <div className="font-medium text-gray-800">{product.name}</div>
                                        <div className="text-sm text-gray-500">{product.size} | Stok: {product.stock_system}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Scan Form */}
                {showForm && currentProduct && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-1 h-6 bg-emerald-600 rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-800">Input Stok Fisik</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-gray-600 text-sm mb-1">Nama Barang</label>
                                <input type="text" className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-800" value={currentProduct.name} readOnly />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-600 text-sm mb-1">Size</label>
                                    <input type="text" className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-800" value={currentProduct.size} readOnly />
                                </div>
                                <div>
                                    <label className="block text-gray-600 text-sm mb-1">Stok Sistem</label>
                                    <input type="text" className="w-full px-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-gray-800" value={currentProduct.stock_system} readOnly />
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-medium mb-1">Stok Fisik <span className="text-red-500">*</span></label>
                                <input type="number" className="w-full px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" value={physicalStock} onChange={(e) => setPhysicalStock(e.target.value)} placeholder="Masukkan jumlah stok fisik" autoFocus />
                            </div>
                            <div>
                                <label className="block text-gray-600 text-sm mb-1">Catatan (opsional)</label>
                                <textarea className="w-full px-4 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Barang rusak, hilang, pindah rak..." />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button onClick={saveScan} disabled={loading} className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50">
                                    {loading ? 'Menyimpan...' : 'Simpan'}
                                </button>
                                <button onClick={closeForm} className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition">
                                    Batal
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Scans */}
                {!showForm && recentScans.length > 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-1 h-6 bg-purple-600 rounded-full"></div>
                            <h2 className="text-lg font-semibold text-gray-800">Riwayat Scan</h2>
                        </div>
                        <div className="space-y-2">
                            {recentScans.map(scan => (
                                <div key={scan._id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium text-gray-800">{scan.product?.name}</div>
                                        <div className="text-sm text-gray-500">Stok fisik: {scan.stock_physical}</div>
                                    </div>
                                    {scan.note && (
                                        <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                                            📝 {scan.note}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}