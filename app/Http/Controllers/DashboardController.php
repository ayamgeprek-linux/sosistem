<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Product;
use App\Models\OpnameSession;
use App\Models\OpnameItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    public function index()
    {
        try {
            $totalProducts = Product::count();
            
            // Filter berdasarkan created_at (bukan date)
            $startOfDay = now()->startOfDay();
            $endOfDay = now()->endOfDay();
            
            $sessions = OpnameSession::whereBetween('created_at', [$startOfDay, $endOfDay])->get();
            
            $crews = User::where('role', 'crew')->get();
            $crewStats = [];
            $allScannedProductIds = [];
            
            foreach ($sessions as $session) {
                $items = OpnameItem::where('session_id', $session->_id)->get();
                foreach ($items as $item) {
                    $allScannedProductIds[] = (string)$item->product_id;
                }
            }
            $allScannedProductIds = array_unique($allScannedProductIds);
            $missingCount = $totalProducts - count($allScannedProductIds);
            
            foreach ($crews as $crew) {
                $session = OpnameSession::where('crew_id', $crew->_id)
                    ->whereBetween('created_at', [$startOfDay, $endOfDay])
                    ->first();
                
                if ($session) {
                    $scannedCount = OpnameItem::where('session_id', $session->_id)->count();
                    $isActive = true;
                    $progress = $totalProducts > 0 ? round(($scannedCount / $totalProducts) * 100) : 0;
                } else {
                    $scannedCount = 0;
                    $isActive = false;
                    $progress = 0;
                }
                
                $crewStats[] = [
                    'id' => (string)$crew->_id,
                    'name' => $crew->name,
                    'progress' => $progress,
                    'scanned_count' => $scannedCount,
                    'target_count' => $totalProducts,
                    'is_active' => $isActive
                ];
            }
            
            $totalScanned = OpnameItem::whereHas('session', function($q) use ($startOfDay, $endOfDay) {
                $q->whereBetween('created_at', [$startOfDay, $endOfDay]);
            })->count();
            
            return response()->json([
                'success' => true,
                'totalProducts' => $totalProducts,
                'totalScanned' => $totalScanned,
                'missingCount' => $missingCount,
                'crewStats' => $crewStats,
                'totalCrews' => $crews->count()
            ]);
            
        } catch (\Exception $e) {
            Log::error('Dashboard error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
    
    public function debugSessions()
    {
        $startOfDay = now()->startOfDay();
        $endOfDay = now()->endOfDay();
        
        $sessions = OpnameSession::whereBetween('created_at', [$startOfDay, $endOfDay])->get();
        
        $result = [];
        foreach ($sessions as $session) {
            $crew = User::find($session->crew_id);
            $items = OpnameItem::where('session_id', $session->_id)->get();
            $result[] = [
                'crew_name' => $crew ? $crew->name : 'Unknown',
                'created_at' => $session->created_at,
                'scanned_count' => $items->count(),
                'status' => $session->status
            ];
        }
        
        return response()->json([
            'today' => now()->toDateString(),
            'now' => now()->toString(),
            'total_sessions' => $sessions->count(),
            'crews' => $result
        ]);
    }
}