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
    Route::get('/crew/scan', function () {
        return view('app', ['users' => User::where('is_active', true)->get()]);
    });
});

// API routes (WAJIB ada prefix 'api')
Route::prefix('api')->group(function () {
    // Auth
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth');
    Route::get('/current-user', [AuthController::class, 'currentUser'])->middleware('auth');
    
    // Products
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store'])->middleware('auth');
    Route::delete('/products/{id}', [ProductController::class, 'destroy'])->middleware('auth');
    Route::get('/product/by-barcode/{barcode}', [ProductController::class, 'getByBarcode']);
    Route::get('/products/search', [ProductController::class, 'search']);
    
    // Opname (Crew) - PASTIKAN ROUTE INI ADA
    Route::get('/crew/scan-data', [OpnameController::class, 'crewScan'])->middleware('auth');
    Route::post('/crew/scan-save', [OpnameController::class, 'saveScan'])->middleware('auth');  // ← ROUTE INI
    
    // Dashboard (Owner)
    Route::get('/owner/dashboard-data', [DashboardController::class, 'index'])->middleware('auth');
    
    // Reports
    Route::post('/reports/generate', [ReportController::class, 'generate'])->middleware('auth');
    
    // Upload Excel
    Route::post('/upload', [ProductController::class, 'uploadExcel'])->middleware('auth');
    Route::get('/download-template', [ProductController::class, 'downloadTemplate']);
});