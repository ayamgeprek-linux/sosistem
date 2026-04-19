import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function CrewScan() {
    const [progress, setProgress] = useState(0);
    const [scannedCount, setScannedCount] = useState(0);
    const [remainingCount, setRemainingCount] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);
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
            const response = await fetch('/api/crew/scan-data', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
            });
            const data = await response.json();
            setProgress(data.progress);
            setScannedCount(data.scannedCount);
            setRemainingCount(data.remainingCount);
            setTotalProducts(data.totalProducts);
            setRecentScans(data.recentScans);
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    const initScanner = () => {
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
            if (data.product) {
                showScanForm(data.product);
            } else {
                alert('Barang tidak ditemukan! Silakan minta Kepala Toko untuk menambahkan.');
                initScanner();
            }
        } catch (error) {
            console.error(error);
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
            setSearchResults(data.products);
        } catch (error) {
            console.error(error);
        }
    };

    const showScanForm = (product) => {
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

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('product_id', currentProduct._id);
            formData.append('stock_physical', physicalStock);
            formData.append('note', note);

            const response = await fetch('/api/crew/scan-save', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: formData,
            });

            const data = await response.json();
            if (data.success) {
                alert(data.message);
                closeForm();
                loadData();
            }
        } catch (error) {
            alert('Gagal menyimpan!');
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
        <div className="min-h-screen p-4">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">📷 Scan Barcode</h1>
                            <p className="text-white/60">Halo, Crew</p>
                        </div>
                        <button onClick={handleLogout} className="px-6 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                            🚪 Logout
                        </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="flex justify-between text-white mb-2">
                            <span>Progress Opname Hari Ini</span>
                            <span className="font-bold">{progress}%</span>
                        </div>
                        <div className="bg-white/20 rounded-full h-3 overflow-hidden">
                            <div className="bg-gradient-to-r from-indigo-500 to-pink-500 h-full rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                        </div>
                        <div className="flex justify-between mt-2 text-white/60 text-sm">
                            <span>✅ {scannedCount} barang di-scan</span>
                            <span>⏳ {remainingCount} barang tersisa</span>
                        </div>
                    </div>

                    {/* Scanner Area */}
                    {!showForm && (
                        <div className="text-center mb-6">
                            <div id="scanner" className="w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-lg bg-black"></div>
                            <p className="text-white/60 mt-3 text-sm">Arahkan kamera ke barcode</p>
                        </div>
                    )}

                    {/* Manual Search */}
                    {!showForm && (
                        <div className="mb-6">
                            <input type="text" placeholder="Atau cari manual (ketik nama barang)..." className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20 focus:outline-none focus:border-purple-500" value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); searchProducts(e.target.value); }} />
                            {searchResults.length > 0 && (
                                <div className="mt-2 bg-white/5 backdrop-blur-md rounded-xl max-h-60 overflow-y-auto">
                                    {searchResults.map(product => (
                                        <div key={product._id} className="p-3 border-b border-white/10 cursor-pointer hover:bg-white/5 transition" onClick={() => showScanForm(product)}>
                                            <div className="text-white font-medium">{product.name}</div>
                                            <div className="text-white/50 text-sm">{product.size} | Stok: {product.stock_system}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Scan Form */}
                    {showForm && currentProduct && (
                        <div className="bg-white/5 backdrop-blur-md rounded-xl p-5 mt-4">
                            <h4 className="text-white font-bold text-lg mb-4">📝 Input Stok Fisik</h4>
                            <div className="mb-3"><label className="text-white/80 text-sm block mb-1">Nama Barang</label><input type="text" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={currentProduct.name} readOnly /></div>
                            <div className="mb-3"><label className="text-white/80 text-sm block mb-1">Size</label><input type="text" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={currentProduct.size} readOnly /></div>
                            <div className="mb-3"><label className="text-white/80 text-sm block mb-1">Stok Sistem</label><input type="text" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={currentProduct.stock_system} readOnly /></div>
                            <div className="mb-3"><label className="text-white/80 text-sm block mb-1">Stok Fisik *</label><input type="number" className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" value={physicalStock} onChange={(e) => setPhysicalStock(e.target.value)} placeholder="Masukkan jumlah stok fisik" autoFocus /></div>
                            <div className="mb-4"><label className="text-white/80 text-sm block mb-1">Catatan (opsional)</label><textarea className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-white/20" rows="2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Barang rusak, hilang, pindah rak, dll..." /></div>
                            <div className="flex gap-3"><button onClick={saveScan} disabled={loading} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold disabled:opacity-50">{loading ? '⏳ Menyimpan...' : '💾 Simpan'}</button><button onClick={closeForm} className="px-6 py-3 rounded-xl bg-white/10 text-white">Batal</button></div>
                        </div>
                    )}

                    {/* Recent Scans */}
                    {!showForm && recentScans.length > 0 && (
                        <div className="mt-6">
                            <h4 className="text-white font-semibold mb-3">📋 Hasil Scan Terbaru</h4>
                            <div className="bg-white/5 backdrop-blur-md rounded-xl max-h-80 overflow-y-auto">
                                {recentScans.map(scan => (
                                    <div key={scan._id} className="p-3 border-b border-white/10">
                                        <div className="flex justify-between items-start"><div><div className="text-white font-medium">{scan.product?.name}</div><div className="text-white/50 text-sm">Stok fisik: {scan.stock_physical}</div></div>{scan.note && <div className="text-yellow-400/80 text-xs bg-yellow-400/10 px-2 py-1 rounded-full">📝 {scan.note}</div>}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}