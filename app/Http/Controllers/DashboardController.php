<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Product;
use App\Models\OpnameSession;
use App\Models\OpnameItem;

class DashboardController extends Controller
{
    public function index()
    {
        $totalProducts = Product::count();
        
        $todaySessions = OpnameSession::where('date', today()->toDateString())->get();
        $totalScanned = 0;
        foreach ($todaySessions as $session) {
            $totalScanned += OpnameItem::where('session_id', $session->_id)->count();
        }
        
        $allProductIds = Product::pluck('_id')->toArray();
        $scannedProductIds = [];
        foreach ($todaySessions as $session) {
            $items = OpnameItem::where('session_id', $session->_id)->get();
            foreach ($items as $item) {
                $scannedProductIds[] = (string)$item->product_id;
            }
        }
        $scannedProductIds = array_unique($scannedProductIds);
        $missingCount = count(array_diff($allProductIds, $scannedProductIds));
        
        $crews = User::where('role', 'crew')->get();
        $crewStats = [];
        foreach ($crews as $crew) {
            $session = OpnameSession::where('crew_id', $crew->_id)
                ->where('date', today()->toDateString())
                ->first();
            
            $scannedCount = $session ? OpnameItem::where('session_id', $session->_id)->count() : 0;
            $targetCount = Product::count();
            
            $crewStats[] = [
                'id' => $crew->_id,
                'name' => $crew->name,
                'progress' => $targetCount > 0 ? round(($scannedCount / $targetCount) * 100) : 0,
                'scanned_count' => $scannedCount,
                'target_count' => $targetCount,
                'last_active' => $session ? $session->updated_at : null,
                'is_active' => $session && $session->status == 'in_progress'
            ];
        }
        
        $missingProducts = Product::whereNotIn('_id', $scannedProductIds)->get();
        foreach ($missingProducts as $product) {
            $missingCrews = [];
            foreach ($crews as $crew) {
                $session = OpnameSession::where('crew_id', $crew->_id)
                    ->where('date', today()->toDateString())
                    ->first();
                $hasScanned = false;
                if ($session) {
                    $hasScanned = OpnameItem::where('session_id', $session->_id)
                        ->where('product_id', $product->_id)
                        ->exists();
                }
                if (!$hasScanned) {
                    $missingCrews[] = $crew->name;
                }
            }
            $product->missing_crews = $missingCrews;
        }
        
        $totalCrews = $crews->count();
        
        return response()->json([
            'totalProducts' => $totalProducts,
            'totalScanned' => $totalScanned,
            'missingCount' => $missingCount,
            'crewStats' => $crewStats,
            'missingProducts' => $missingProducts,
            'totalCrews' => $totalCrews
        ]);
    }
}