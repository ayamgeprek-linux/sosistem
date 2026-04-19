<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::orderBy('name')->get();
        return response()->json(['products' => $products]);
    }
    
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required',
            'size' => 'required',
            'stock_system' => 'required|integer',
        ]);
        
        $lastProduct = Product::orderBy('_id', 'desc')->first();
        $lastId = $lastProduct ? intval(substr($lastProduct->barcode ?? 'BRG-000', 4)) : 0;
        
        $product = Product::create([
            'name' => $request->name,
            'size' => $request->size,
            'barcode' => $request->barcode ?? 'BRG-' . str_pad($lastId + 1, 3, '0', STR_PAD_LEFT),
            'stock_system' => $request->stock_system,
            'price' => $request->price ?? 0,
            'category' => $request->category,
            'rak' => $request->rak,
            'created_by' => auth()->id()
        ]);
        
        return response()->json(['success' => true, 'product' => $product]);
    }
    
    public function destroy($id)
    {
        $product = Product::find($id);
        if ($product) {
            $product->delete();
            return response()->json(['success' => true]);
        }
        return response()->json(['error' => 'Product not found'], 404);
    }
    
    public function getByBarcode($barcode)
    {
        $product = Product::where('barcode', $barcode)->first();
        return response()->json(['product' => $product]);
    }
    
    public function search(Request $request)
    {
        $products = Product::where('name', 'like', '%' . $request->q . '%')
            ->orWhere('barcode', 'like', '%' . $request->q . '%')
            ->limit(10)
            ->get();
        return response()->json(['products' => $products]);
    }
    
    public function uploadExcel(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls'
        ]);
        
        $file = $request->file('file');
        $spreadsheet = IOFactory::load($file->getPathname());
        $sheet = $spreadsheet->getActiveSheet();
        $rows = $sheet->toArray();
        
        array_shift($rows);
        
        $successCount = 0;
        foreach ($rows as $row) {
            if (empty($row[0])) continue;
            
            Product::updateOrCreate(
                ['barcode' => $row[2] ?? null],
                [
                    'name' => $row[0],
                    'size' => $row[1],
                    'stock_system' => $row[3] ?? 0,
                    'price' => $row[4] ?? 0,
                    'created_by' => auth()->id()
                ]
            );
            $successCount++;
        }
        
        return response()->json(['success' => true, 'count' => $successCount]);
    }
    
    public function downloadTemplate()
    {
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="template_barang.csv"',
        ];
        
        $callback = function() {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['nama_barang', 'size', 'barcode', 'stock_awal', 'harga']);
            fputcsv($file, ['Indomie Goreng', '75g', 'BRG-001', '100', '3500']);
            fputcsv($file, ['Pepsodent', '160g', 'BRG-002', '50', '12000']);
            fclose($file);
        };
        
        return response()->stream($callback, 200, $headers);
    }
}