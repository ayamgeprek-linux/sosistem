<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\OpnameSession;
use App\Models\OpnameItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OpnameController extends Controller
{
    public function crewScan()
    {
        try {
            $userId = auth()->id();
            $startOfDay = now()->startOfDay();
            $endOfDay = now()->endOfDay();
            
            $session = OpnameSession::where('crew_id', $userId)
                ->whereBetween('created_at', [$startOfDay, $endOfDay])
                ->first();
            
            if (!$session) {
                $session = OpnameSession::create([
                    'crew_id' => $userId,
                    'date' => now()->toDateString(),
                    'status' => 'in_progress',
                    'total_items' => Product::count(),
                    'scanned_items' => 0
                ]);
            }
            
            $scannedCount = OpnameItem::where('session_id', $session->_id)->count();
            $totalProducts = Product::count();
            $remainingCount = $totalProducts - $scannedCount;
            $progress = $totalProducts > 0 ? round(($scannedCount / $totalProducts) * 100) : 0;
            
            if ($session->scanned_items != $scannedCount) {
                $session->scanned_items = $scannedCount;
                $session->save();
            }
            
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
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    
    public function saveScan(Request $request)
    {
        try {
            $request->validate([
                'product_id' => 'required',
                'stock_physical' => 'required|integer|min:0'
            ]);
            
            $product = Product::find($request->product_id);
            if (!$product) {
                return response()->json(['error' => 'Produk tidak ditemukan'], 404);
            }
            
            $userId = auth()->id();
            $startOfDay = now()->startOfDay();
            $endOfDay = now()->endOfDay();
            
            $session = OpnameSession::where('crew_id', $userId)
                ->whereBetween('created_at', [$startOfDay, $endOfDay])
                ->first();
            
            if (!$session) {
                $session = OpnameSession::create([
                    'crew_id' => $userId,
                    'date' => now()->toDateString(),
                    'status' => 'in_progress',
                    'total_items' => Product::count(),
                    'scanned_items' => 0
                ]);
            }
            
            $existing = OpnameItem::where('session_id', $session->_id)
                ->where('product_id', $request->product_id)
                ->first();
            
            if ($existing) {
                $existing->update([
                    'stock_physical' => (int)$request->stock_physical,
                    'note' => $request->note
                ]);
                $message = 'Data berhasil diperbarui!';
            } else {
                OpnameItem::create([
                    'session_id' => $session->_id,
                    'product_id' => $request->product_id,
                    'stock_physical' => (int)$request->stock_physical,
                    'note' => $request->note
                ]);
                $message = 'Data berhasil disimpan!';
            }
            
            $newScannedCount = OpnameItem::where('session_id', $session->_id)->count();
            $session->scanned_items = $newScannedCount;
            $session->save();
            
            $totalProducts = Product::count();
            $progress = $totalProducts > 0 ? round(($newScannedCount / $totalProducts) * 100) : 0;
            $remainingCount = $totalProducts - $newScannedCount;
            
            return response()->json([
                'success' => true,
                'message' => $message,
                'progress' => $progress,
                'scanned_count' => $newScannedCount,
                'remaining_count' => $remainingCount,
                'total_products' => $totalProducts,
                'difference' => (int)$request->stock_physical - $product->stock_system,
                'product_name' => $product->name
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    
    public function getProductByBarcode($barcode)
    {
        try {
            $product = Product::where('barcode', $barcode)->first();
            if ($product) {
                return response()->json([
                    'success' => true,
                    'product' => [
                        '_id' => (string)$product->_id,
                        'name' => $product->name,
                        'size' => $product->size,
                        'barcode' => $product->barcode,
                        'stock_system' => $product->stock_system,
                    ]
                ]);
            }
            return response()->json(['success' => false, 'message' => 'Barang tidak ditemukan'], 404);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
    
    public function searchProduct(Request $request)
    {
        try {
            $query = $request->get('q');
            $products = Product::where('name', 'like', '%' . $query . '%')
                ->orWhere('barcode', 'like', '%' . $query . '%')
                ->limit(10)
                ->get();
            
            $formatted = [];
            foreach ($products as $p) {
                $formatted[] = [
                    '_id' => (string)$p->_id,
                    'name' => $p->name,
                    'size' => $p->size,
                    'stock_system' => $p->stock_system,
                ];
            }
            return response()->json(['products' => $formatted]);
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }
}