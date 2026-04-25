<?php

use App\Http\Controllers\OpnameController;
use Illuminate\Support\Facades\Route;

Route::post('/crew/scan-save', [OpnameController::class, 'saveScan']);
Route::get('/crew/scan-data', [OpnameController::class, 'crewScan']);