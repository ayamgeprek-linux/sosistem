<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\OpnameSession;
use App\Models\OpnameItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Barryvdh\DomPDF\Facade\Pdf;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class ReportController extends Controller
{
    // Tampilkan halaman laporan
    public function index()
    {
        return response()->json([
            'success' => true,
            'message' => 'Report page ready'
        ]);
    }
    
    // Generate laporan
    public function generate(Request $request)
    {
        try {
             $date = $request->date ?? date('Y-m-d');
        $crewId = $request->crew_id ?? 'all';
        $reportType = $request->report_type ?? 'full';
        $format = $request->input('format', 'pdf');  // ← PAKAI INI
        
            
            // Get sessions
            $query = OpnameSession::with(['crew', 'items.product'])
                ->whereDate('date', $date);
            
            if ($crewId != 'all') {
                $query->where('crew_id', $crewId);
            }
            
            $sessions = $query->get();
            
            // Get all products
            $allProducts = Product::all();
            
            // Track scanned products
            $scannedProductIds = [];
            $opnameItems = [];
            $notes = [];
            
            foreach ($sessions as $session) {
                foreach ($session->items as $item) {
                    $scannedProductIds[] = (string)$item->product_id;
                    $opnameItems[$item->product_id] = $item;
                    if ($item->note) {
                        $notes[$item->product_id][] = [
                            'crew' => $session->crew->name,
                            'note' => $item->note
                        ];
                    }
                }
            }
            
            $scannedProductIds = array_unique($scannedProductIds);
            
            // Filter based on report type
            $products = [];
            foreach ($allProducts as $product) {
                $item = $opnameItems[(string)$product->_id] ?? null;
                $stockPhysical = $item ? $item->stock_physical : '-';
                $difference = $item ? ($item->stock_physical - $product->stock_system) : null;
                $isScanned = in_array((string)$product->_id, $scannedProductIds);
                
                $include = true;
                if ($reportType == 'discrepancy' && ($difference === null || $difference == 0)) {
                    $include = false;
                }
                if ($reportType == 'missing' && $isScanned) {
                    $include = false;
                }
                if ($reportType == 'damaged' && empty($notes[(string)$product->_id])) {
                    $include = false;
                }
                
                if ($include) {
                    $products[] = (object)[
                        'name' => $product->name,
                        'size' => $product->size,
                        'barcode' => $product->barcode,
                        'stock_system' => $product->stock_system,
                        'stock_physical' => $stockPhysical,
                        'difference' => $difference,
                        'status' => $this->getStatus($difference, $isScanned),
                        'notes' => $notes[(string)$product->_id] ?? [],
                        'is_scanned' => $isScanned
                    ];
                }
            }
            
            $data = [
                'date' => $date,
                'products' => $products,
                'total_products' => count($allProducts),
                'scanned_count' => count($scannedProductIds),
                'missing_count' => count($allProducts) - count($scannedProductIds),
                'discrepancy_count' => count(array_filter($products, function($p) {
                    return $p->difference !== null && $p->difference != 0;
                }))
            ];
            
            if ($format == 'pdf') {
                return $this->generatePDF($data);
            } elseif ($format == 'excel') {
                return $this->generateExcel($data);
            } else {
                return response()->json(['redirect' => route('report.print', $data)]);
            }
            
        } catch (\Exception $e) {
            Log::error('Generate report error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
    
    private function getStatus($difference, $isScanned)
    {
        if (!$isScanned) return '❌ Belum Discan';
        if ($difference === 0) return '✅ Sesuai';
        if ($difference > 0) return '⚠️ Kelebihan +' . $difference;
        return '⚠️ Kekurangan ' . $difference;
    }
    
    private function generatePDF($data)
    {
        $html = view('reports.pdf', $data)->render();
        $pdf = Pdf::loadHTML($html);
        $pdf->setPaper('A4', 'landscape');
        
        return $pdf->download('laporan_opname_' . $data['date'] . '.pdf');
    }
    
    private function generateExcel($data)
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        $sheet->setCellValue('A1', 'LAPORAN STOCK OPNAME');
        $sheet->setCellValue('A2', 'Tanggal: ' . $data['date']);
        
        $sheet->setCellValue('A4', 'No');
        $sheet->setCellValue('B4', 'Nama Barang');
        $sheet->setCellValue('C4', 'Size');
        $sheet->setCellValue('D4', 'Barcode');
        $sheet->setCellValue('E4', 'Stok Sistem');
        $sheet->setCellValue('F4', 'Stok Fisik');
        $sheet->setCellValue('G4', 'Selisih');
        $sheet->setCellValue('H4', 'Status');
        
        $row = 5;
        $no = 1;
        foreach ($data['products'] as $product) {
            $sheet->setCellValue('A' . $row, $no);
            $sheet->setCellValue('B' . $row, $product->name);
            $sheet->setCellValue('C' . $row, $product->size);
            $sheet->setCellValue('D' . $row, $product->barcode);
            $sheet->setCellValue('E' . $row, $product->stock_system);
            $sheet->setCellValue('F' . $row, $product->stock_physical);
            $sheet->setCellValue('G' . $row, $product->difference);
            $sheet->setCellValue('H' . $row, $product->status);
            $row++;
            $no++;
        }
        
        $writer = new Xlsx($spreadsheet);
        $filename = 'laporan_opname_' . $data['date'] . '.xlsx';
        
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        $writer->save('php://output');
        exit;
    }
}