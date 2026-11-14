<?php

namespace Modules\Peminjaman\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Peminjaman\Http\Requests\PeminjamanRequest;
use Modules\Peminjaman\Models\Peminjaman;

class PeminjamanController extends Controller
{
    /** Halaman (cangkang) Inertia. Seluruh data & operasi lewat fetch() ke endpoint JSON di bawah. */
    public function page(): Response
    {
        return Inertia::render('Peminjaman::Index');
    }

    /** GET /peminjaman/data : tampil semua data */
    public function index(): JsonResponse
    {
        return response()->json(['data' => Peminjaman::latest('id')->get()]);
    }

    /** GET /peminjaman/data/{id} : tampil satu data */
    public function show(Peminjaman $peminjaman): JsonResponse
    {
        return response()->json(['data' => $peminjaman]);
    }

    /** POST /peminjaman/data : tambah */
    public function store(PeminjamanRequest $request): JsonResponse
    {
        $data = $request->safe()->except(['bukti']);

        if ($request->hasFile('bukti')) {
            $data['bukti_path'] = $request->file('bukti')->store('bukti_peminjaman', 'public');
        }

        $peminjaman = Peminjaman::create($data);

        return response()->json([
            'message' => 'Data peminjaman berhasil ditambahkan.',
            'data' => $peminjaman,
        ], 201);
    }

    /** PUT /peminjaman/data/{id} : ubah (file lama diganti jika ada file baru) */
    public function update(PeminjamanRequest $request, Peminjaman $peminjaman): JsonResponse
    {
        $data = $request->safe()->except(['bukti']);

        if ($request->hasFile('bukti')) {
            if ($peminjaman->bukti_path) {
                Storage::disk('public')->delete($peminjaman->bukti_path);
            }
            $data['bukti_path'] = $request->file('bukti')->store('bukti_peminjaman', 'public');
        }

        $peminjaman->update($data);

        return response()->json([
            'message' => 'Data peminjaman berhasil diubah.',
            'data' => $peminjaman->fresh(),
        ]);
    }

    /** DELETE /peminjaman/data/{id} : hapus (file ikut terhapus dari storage) */
    public function destroy(Peminjaman $peminjaman): JsonResponse
    {
        if ($peminjaman->bukti_path) {
            Storage::disk('public')->delete($peminjaman->bukti_path);
        }

        $peminjaman->delete();

        return response()->json(['message' => 'Data peminjaman berhasil dihapus.']);
    }
}
