<?php

use App\Http\Controllers\Api\Customer\CategoryController;
use App\Http\Controllers\Api\Customer\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{product}', [ProductController::class, 'show'])->whereUuid('product');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
