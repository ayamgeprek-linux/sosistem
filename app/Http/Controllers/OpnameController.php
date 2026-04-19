<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\OpnameSession;
use App\Models\OpnameItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OpnameController extends Controller
{
    // Get data untuk halaman scan crew
    public function crewScan()
    {
        try {
            $session = OpnameSession::firstOrCreate(
                [
                    'crew_id' => auth()->id(),
                    'date' => today()->toDateString(),
                ],
                [
                    'status' => 'in_progress',
                    'total_items' => Product::count(),
                    'scanned_items' => 0
                ]
            );
            
            $scannedCount = OpnameItem::where('session_id', $session->_id)->count();
            $totalProducts = Product::count();
            $remainingCount = $totalProducts - $scannedCount;
            $progress = $totalProducts > 0 ? round(($scannedCount / $totalProducts) * 100) : 0;
            
            $recentScans = OpnameItem::where('session_id', $session->_id)
                ->with('product')
                ->orderBy('created_at', 'desc')
                ->limit(10)
                ->get();
            
            return response()->json([
                'success' => true,
                'scannedCount' => $scannedCount,
                'remainingCount' => $remainingCount,
                'progress' => $progress,
                'recentScans' => $recentScans,
                'totalProducts' => $totalProducts
            ]);
        } catch (\Exception $e) {
            Log::error('crewScan error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan saat memuat data'], 500);
        }
    }
    
    // Menyimpan hasil scan
    public function saveScan(Request $request)
    {
        try {
            Log::info('Save scan request received', [
                'product_id' => $request->product_id,
                'stock_physical' => $request->stock_physical,
                'user_id' => auth()->id()
            ]);
            
            $request->validate([
                'product_id' => 'required',
                'stock_physical' => 'required|integer|min:0'
            ]);
            
            // Cari product, jika tidak ada return error
            $product = Product::find($request->product_id);
            if (!$product) {
                Log::error('Product not found: ' . $request->product_id);
                return response()->json(['error' => 'Produk tidak ditemukan'], 404);
            }
            
            // Cari atau buat session opname untuk hari ini
            $session = OpnameSession::firstOrCreate(
                [
                    'crew_id' => auth()->id(),
                    'date' => today()->toDateString(),
                ],
                [
                    'status' => 'in_progress',
                    'total_items' => Product::count(),
                    'scanned_items' => 0
                ]
            );
            
            // Cek apakah produk sudah discan sebelumnya hari ini
            $existing = OpnameItem::where('session_id', $session->_id)
                ->where('product_id', $request->product_id)
                ->first();
            
            if ($existing) {
                // Update data yang sudah ada
                $existing->update([
                    'stock_physical' => $request->stock_physical,
                    'note' => $request->note
                ]);
                $message = 'Data berhasil diperbarui!';
            } else {
                // Buat data baru
                OpnameItem::create([
                    'session_id' => $session->_id,
                    'product_id' => $request->product_id,
                    'stock_physical' => $request->stock_physical,
                    'note' => $request->note
                ]);
                $session->increment('scanned_items');
                $message = 'Data berhasil disimpan!';
            }
            
            $difference = $request->stock_physical - $product->stock_system;
            
            return response()->json([
                'success' => true,
                'message' => $message,
                'difference' => $difference,
                'product_name' => $product->name,
                'stock_system' => $product->stock_system,
                'stock_physical' => $request->stock_physical
            ]);
            
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['error' => $e->errors()], 422);
        } catch (\Exception $e) {
            Log::error('saveScan error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan: ' . $e->getMessage()], 500);
        }
    }
    
    // Cari produk berdasarkan barcode
    public function getProductByBarcode($barcode)
    {
        try {
            Log::info('Searching product by barcode: ' . $barcode);
            
            $product = Product::where('barcode', $barcode)->first();
            
            if ($product) {
                return response()->json([
                    'success' => true,
                    'product' => $product
                ]);
            }
            
            // Coba cari dengan barcode yang mengandung (partial match)
            $product = Product::where('barcode', 'like', '%' . $barcode . '%')->first();
            
            if ($product) {
                return response()->json([
                    'success' => true,
                    'product' => $product,
                    'warning' => 'Barcode tidak persis, tetapi ditemukan produk: ' . $product->name
                ]);
            }
            
            return response()->json([
                'success' => false,
                'message' => 'Barang dengan barcode ' . $barcode . ' tidak ditemukan!'
            ], 404);
            
        } catch (\Exception $e) {
            Log::error('getProductByBarcode error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
    
    // Search produk manual (tanpa barcode)
    public function searchProduct(Request $request)
    {
        try {
            $query = $request->get('q');
            
            $products = Product::where('name', 'like', '%' . $query . '%')
                ->orWhere('barcode', 'like', '%' . $query . '%')
                ->limit(10)
                ->get();
            
            return response()->json([
                'success' => true,
                'products' => $products
            ]);
            
        } catch (\Exception $e) {
            Log::error('searchProduct error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
    
    // Get summary opname untuk dashboard owner
    public function getSummary()
    {
        try {
            $todaySessions = OpnameSession::where('date', today()->toDateString())->get();
            
            $totalScanned = 0;
            foreach ($todaySessions as $session) {
                $totalScanned += OpnameItem::where('session_id', $session->_id)->count();
            }
            
            $totalProducts = Product::count();
            $missingCount = $totalProducts - $totalScanned;
            
            // Statistik per crew
            $crews = \App\Models\User::where('role', 'crew')->get();
            $crewStats = [];
            foreach ($crews as $crew) {
                $session = OpnameSession::where('crew_id', $crew->_id)
                    ->where('date', today()->toDateString())
                    ->first();
                
                $scannedCount = $session ? OpnameItem::where('session_id', $session->_id)->count() : 0;
                
                $crewStats[] = [
                    'id' => $crew->_id,
                    'name' => $crew->name,
                    'scanned_count' => $scannedCount,
                    'progress' => $totalProducts > 0 ? round(($scannedCount / $totalProducts) * 100) : 0,
                    'is_active' => $session && $session->status == 'in_progress'
                ];
            }
            
            return response()->json([
                'success' => true,
                'totalScanned' => $totalScanned,
                'totalProducts' => $totalProducts,
                'missingCount' => $missingCount,
                'crewStats' => $crewStats
            ]);
            
        } catch (\Exception $e) {
            Log::error('getSummary error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
}