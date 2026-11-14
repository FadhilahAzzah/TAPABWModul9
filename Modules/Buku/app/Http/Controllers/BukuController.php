<?php

namespace Modules\Buku\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Buku\Http\Requests\BukuRequest;
use Modules\Buku\Models\Book;

class BukuController extends Controller
{
    /** Daftar buku + pencarian + pagination (admin & user). */
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));

        $buku = Book::query()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('judul', 'like', "%{$search}%")
                        ->orWhere('penulis', 'like', "%{$search}%")
                        ->orWhere('penerbit', 'like', "%{$search}%");
                });
            })
            ->latest('id')
            ->paginate(5)
            ->withQueryString();

        return Inertia::render('Buku::Index', [
            'buku' => $buku,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Buku::Form', ['buku' => null]);
    }

    public function store(BukuRequest $request): RedirectResponse
    {
        Book::create($request->validated());

        return redirect()->route('buku.index')->with('success', 'Buku berhasil ditambahkan.');
    }

    public function edit(Book $buku): Response
    {
        return Inertia::render('Buku::Form', ['buku' => $buku]);
    }

    public function update(BukuRequest $request, Book $buku): RedirectResponse
    {
        $buku->update($request->validated());

        return redirect()->route('buku.index')->with('success', 'Buku berhasil diubah.');
    }

    public function destroy(Book $buku): RedirectResponse
    {
        $buku->delete();

        return redirect()->route('buku.index')->with('success', 'Buku berhasil dihapus.');
    }
}
