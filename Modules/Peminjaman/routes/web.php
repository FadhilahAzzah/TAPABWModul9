<?php

use Illuminate\Support\Facades\Route;
use Modules\Peminjaman\Http\Controllers\PeminjamanController;

// Dapat diakses admin maupun user (cukup login)
Route::middleware('auth')->prefix('peminjaman')->name('peminjaman.')->group(function () {
    Route::get('/', [PeminjamanController::class, 'page'])->name('index');

    // Endpoint AJAX (JSON)
    Route::get('data', [PeminjamanController::class, 'index'])->name('data.index');
    Route::post('data', [PeminjamanController::class, 'store'])->name('data.store');
    Route::get('data/{peminjaman}', [PeminjamanController::class, 'show'])->name('data.show');
    Route::put('data/{peminjaman}', [PeminjamanController::class, 'update'])->name('data.update');
    Route::delete('data/{peminjaman}', [PeminjamanController::class, 'destroy'])->name('data.destroy');
});
