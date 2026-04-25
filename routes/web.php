<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OpnameController;
use App\Http\Controllers\ReportController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

// Halaman utama (login)
Route::get('/', [AuthController::class, 'showLogin'])->name('login');

// Halaman setelah login
Route::middleware('auth')->group(function () {
    Route::get('/owner/dashboard', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
    Route::get('/owner/products', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
    Route::get('/owner/upload', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
    Route::get('/owner/reports', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
    Route::get('/owner/statistics', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
    Route::get('/crew/scan', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
});

// API ROUTES - Untuk React
Route::prefix('api')->group(function () {
    // Auth
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');
    
    // Products
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store'])->middleware('auth');
    Route::delete('/products/{id}', [ProductController::class, 'destroy'])->middleware('auth');
    Route::get('/product/by-barcode/{barcode}', [OpnameController::class, 'getProductByBarcode']);
    Route::get('/products/search', [OpnameController::class, 'searchProduct']);
    
    // Opname Crew - INI YANG PENTING
    Route::post('/crew/scan-save', [OpnameController::class, 'saveScan'])->middleware('auth');
    Route::get('/crew/scan-data', [OpnameController::class, 'crewScan'])->middleware('auth');
    
    // Dashboard Owner
    Route::get('/owner/dashboard-data', [DashboardController::class, 'index'])->middleware('auth');
    Route::get('/owner/statistics', [DashboardController::class, 'statistics'])->middleware('auth');
    
    // Reports
    Route::post('/reports/generate', [ReportController::class, 'generate'])->middleware('auth');
    
    // Upload Excel
    Route::post('/upload', [ProductController::class, 'uploadExcel'])->middleware('auth');
    Route::get('/download-template', [ProductController::class, 'downloadTemplate']);

    // TEST ROUTE - Tanpa middleware, tanpa prefix
Route::post('/scan-save-direct', function() {
    return response()->json(['message' => 'Route langsung berhasil!']);
});

Route::post('/scan-save', [App\Http\Controllers\OpnameController::class, 'saveScan']);
Route::get('/scan-data', [App\Http\Controllers\OpnameController::class, 'crewScan']);
});
// TEST ROUTE - Paling bawah
Route::post('/scan-save-direct', function() {
    return response()->json(['message' => 'Route langsung berhasil!']);
});
// ROUTE SCAN - Tambahkan di paling bawah file
Route::post('/scan-save', [App\Http\Controllers\OpnameController::class, 'saveScan']);
Route::get('/scan-data', [App\Http\Controllers\OpnameController::class, 'crewScan']);
// ROUTE SCAN (tanpa middleware CSRF)
// API ROUTES - Tambahkan ini
Route::get('/user-stats', [App\Http\Controllers\DashboardController::class, 'getUserStats'])->middleware('auth');
// Debug route - untuk cek session crew (hapus nanti)
Route::get('/debug-sessions', [App\Http\Controllers\DashboardController::class, 'debugSessions']);