<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\NotesController;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api')
    ->withoutMiddleware([VerifyCsrfToken::class])
    ->group(function () {
        Route::options('{any}', function () {
            return response('', 200)
                ->header('Access-Control-Allow-Origin', '*')
                ->header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE')
                ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        })->where('any', '.*');

        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/register', [AuthController::class, 'register']);
        Route::get('/notes', [NotesController::class, 'index']);
        Route::post('/notes', [NotesController::class, 'store']);
        Route::put('/notes/{id}', [NotesController::class, 'update']);
        Route::delete('/notes/{id}', [NotesController::class, 'destroy']);
        Route::get('/user', [AuthController::class, 'user']);
    });
