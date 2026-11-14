<?php

namespace Modules\Peminjaman\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PeminjamanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // admin & user boleh (sudah dilindungi middleware auth)
    }

    public function rules(): array
    {
        return [
            'nama_peminjam' => ['required', 'string', 'max:100'],
            'judul_buku' => ['required', 'string', 'max:150'],
            'tanggal_pinjam' => ['required', 'date'],
            'tanggal_kembali' => ['nullable', 'date', 'after_or_equal:tanggal_pinjam'],
            'status' => ['required', 'in:Dipinjam,Dikembalikan'],
            'bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'], // maks 2 MB
        ];
    }

    public function attributes(): array
    {
        return [
            'nama_peminjam' => 'nama peminjam',
            'judul_buku' => 'judul buku',
            'tanggal_pinjam' => 'tanggal pinjam',
            'tanggal_kembali' => 'tanggal kembali',
            'status' => 'status',
            'bukti' => 'file bukti',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Kolom :attribute wajib diisi.',
            'string' => 'Kolom :attribute harus berupa teks.',
            'max.string' => 'Kolom :attribute maksimal :max karakter.',
            'date' => 'Kolom :attribute harus berupa tanggal yang valid.',
            'after_or_equal' => 'Tanggal kembali tidak boleh sebelum tanggal pinjam.',
            'in' => 'Status harus Dipinjam atau Dikembalikan.',
            'mimes' => 'File bukti harus berformat jpg, png, atau pdf.',
            'max.file' => 'Ukuran file bukti maksimal 2 MB.',
            'uploaded' => 'File bukti gagal diunggah (maksimal 2 MB).',
        ];
    }
}
