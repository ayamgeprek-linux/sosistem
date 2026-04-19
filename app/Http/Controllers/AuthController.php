<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Tampilkan halaman login dengan data users
    public function showLogin()
    {
        try {
            $users = User::where('is_active', true)->get();
            return view('app', ['users' => $users]);
        } catch (\Exception $e) {
            Log::error('Error fetching users: ' . $e->getMessage());
            return view('app', ['users' => []]);
        }
    }
    
    // Proses login API
    public function login(Request $request)
    {
        try {
            $request->validate([
                'user_id' => 'required',
                'pin' => 'required'
            ]);
            
            $user = User::find($request->user_id);
            
            if (!$user) {
                return response()->json(['error' => 'User tidak ditemukan'], 404);
            }
            
            // PIN default 1234 untuk semua user (sementara untuk testing)
            if ($request->pin == '1234') {
                Auth::login($user);
                $request->session()->regenerate();
                
                $redirect = $user->role == 'owner' ? '/owner/dashboard' : '/crew/scan';
                
                return response()->json([
                    'success' => true,
                    'redirect' => $redirect,
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'role' => $user->role
                    ]
                ]);
            }
            
            // Cek PIN dengan hash (untuk production nanti)
            // if (Hash::check($request->pin, $user->pin)) {
            //     Auth::login($user);
            //     $request->session()->regenerate();
            //     
            //     $redirect = $user->role == 'owner' ? '/owner/dashboard' : '/crew/scan';
            //     
            //     return response()->json([
            //         'success' => true,
            //         'redirect' => $redirect,
            //         'user' => [
            //             'id' => $user->id,
            //             'name' => $user->name,
            //             'role' => $user->role
            //         ]
            //     ]);
            // }
            
            return response()->json(['error' => 'PIN salah!'], 422);
            
        } catch (\Exception $e) {
            Log::error('Login error: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan'], 500);
        }
    }
    
    // Logout
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        
        return response()->json(['redirect' => '/']);
    }
    
    // Get current user (untuk cek session)
    public function currentUser(Request $request)
    {
        if ($request->user()) {
            return response()->json([
                'user' => [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'role' => $request->user()->role
                ]
            ]);
        }
        
        return response()->json(['user' => null]);
    }
}