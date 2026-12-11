<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Buat/perbarui akun admin dari config('shop.admin') (diisi lewat .env).
     */
    public function run(): void
    {
        /** @var array{name: string, email: ?string, password: ?string} $admin */
        $admin = config('shop.admin');

        if (blank($admin['email']) || blank($admin['password'])) {
            $this->command?->warn('AdminSeeder dilewati: isi ADMIN_EMAIL dan ADMIN_PASSWORD di .env.');

            return;
        }

        $user = User::firstOrNew(['email' => $admin['email']]);
        $user->name = $admin['name'];
        $user->password = $admin['password'];
        $user->email_verified_at ??= now();
        $user->is_admin = true;
        $user->save();
    }
}
