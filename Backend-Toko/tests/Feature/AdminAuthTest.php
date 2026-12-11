<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

test('admin can login and receives a bearer token', function () {
    User::factory()->admin()->create(['email' => 'admin@test.id', 'password' => 'secret-123']);

    $response = $this->postJson('/api/admin/login', ['email' => 'admin@test.id', 'password' => 'secret-123'])
        ->assertOk()
        ->assertJsonPath('token_type', 'Bearer')
        ->assertJsonPath('user.email', 'admin@test.id')
        ->assertJsonMissingPath('user.password');

    $this->withToken($response->json('token'))
        ->getJson('/api/admin/me')
        ->assertOk()
        ->assertJsonPath('email', 'admin@test.id');
});

test('login fails with wrong password', function () {
    User::factory()->admin()->create(['email' => 'admin@test.id', 'password' => 'secret-123']);

    $this->postJson('/api/admin/login', ['email' => 'admin@test.id', 'password' => 'salah'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('email');
});

test('login validates input', function () {
    $this->postJson('/api/admin/login', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email', 'password']);
});

test('non admin cannot login to admin', function () {
    User::factory()->create(['email' => 'user@test.id', 'password' => 'secret-123']);

    $this->postJson('/api/admin/login', ['email' => 'user@test.id', 'password' => 'secret-123'])
        ->assertForbidden();
});

test('login is rate limited', function () {
    foreach (range(1, 5) as $attempt) {
        $this->postJson('/api/admin/login', ['email' => 'x@test.id', 'password' => 'salah']);
    }

    $this->postJson('/api/admin/login', ['email' => 'x@test.id', 'password' => 'salah'])
        ->assertTooManyRequests();
});

test('logout revokes the current token', function () {
    $admin = User::factory()->admin()->create();
    $token = $admin->createToken('admin')->plainTextToken;

    $this->withToken($token)->postJson('/api/admin/logout')->assertOk();

    expect($admin->tokens()->count())->toBe(0);
});

test('admin routes require authentication', function (string $method, string $uri) {
    $this->json($method, $uri)->assertUnauthorized();
})->with([
    ['GET', '/api/admin/me'],
    ['POST', '/api/admin/logout'],
    ['GET', '/api/admin/products'],
    ['POST', '/api/admin/products'],
    ['GET', '/api/admin/orders'],
]);

test('admin routes reject non admin users', function (string $method, string $uri) {
    Sanctum::actingAs(User::factory()->create());

    $this->json($method, $uri)->assertForbidden();
})->with([
    ['GET', '/api/admin/me'],
    ['GET', '/api/admin/products'],
    ['POST', '/api/admin/products'],
    ['GET', '/api/admin/orders'],
]);
