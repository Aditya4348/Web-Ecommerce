<?php

use App\Exceptions\InsufficientStockException;
use Illuminate\Support\Facades\Route;

test('health endpoint returns ok', function () {
    $this->getJson('/api/health')
        ->assertOk()
        ->assertExactJson(['status' => 'ok']);
});

test('cors allows the frontend origin', function () {
    $this->withHeaders([
        'Origin' => 'http://localhost:5173',
        'Access-Control-Request-Method' => 'GET',
    ])->options('/api/health')
        ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
});

test('cors does not allow unknown origins', function () {
    $response = $this->withHeaders(['Origin' => 'http://evil.test'])->get('/api/health');

    expect($response->headers->get('Access-Control-Allow-Origin'))->not->toBe('http://evil.test');
});

test('unknown api route returns json 404', function () {
    $this->get('/api/does-not-exist')
        ->assertNotFound()
        ->assertExactJson(['message' => 'Resource not found.']);
});

test('protected api route returns json 401', function () {
    $this->get('/api/user')
        ->assertUnauthorized()
        ->assertJson(['message' => 'Unauthenticated.']);
});

test('validation errors return json 422', function () {
    Route::post('/api/_test/validate', fn () => request()->validate(['name' => 'required']));

    $this->post('/api/_test/validate')
        ->assertUnprocessable()
        ->assertJsonValidationErrors('name');
});

test('insufficient stock returns json 409', function () {
    Route::get('/api/_test/stock', fn () => throw new InsufficientStockException([
        ['productId' => 'p-1', 'name' => 'Produk A', 'requested' => 5, 'available' => 2],
    ]));

    $this->get('/api/_test/stock')
        ->assertStatus(409)
        ->assertJsonPath('errors.stock.0.available', 2);
});
