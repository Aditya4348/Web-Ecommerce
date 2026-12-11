<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Admin Account (AdminSeeder)
    |--------------------------------------------------------------------------
    |
    | Kredensial akun admin awal yang dibuat oleh AdminSeeder. Isi lewat .env;
    | jika email atau password kosong, seeder melewati pembuatan admin.
    |
    */

    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin MiniShop'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

];
