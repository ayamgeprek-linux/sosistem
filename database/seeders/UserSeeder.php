<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run()
    {
        // Owner
        User::create([
            'name' => 'Kepala Toko',
            'email' => 'owner@tokoku.com',
            'pin' => Hash::make('1234'),
            'role' => 'owner',
            'is_active' => true
        ]);
        
        // Crew
        $crews = ['Budi', 'Ani', 'Citra'];
        foreach ($crews as $crew) {
            User::create([
                'name' => $crew,
                'email' => strtolower($crew) . '@tokoku.com',
                'pin' => Hash::make('1234'),
                'role' => 'crew',
                'is_active' => true
            ]);
        }
        
        echo "Users seeded successfully!\n";
    }
}