<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Buku\Models\Book;
use Modules\Peminjaman\Models\Peminjaman;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Akun awal: 1 admin dan 1 user (password: "password")
        User::updateOrCreate(['email' => 'admin@sipustaka.test'], [
            'name' => 'Admin SiPustaka',
            'password' => 'password',
            'role' => User::ROLE_ADMIN,
            'email_verified_at' => now(),
        ]);

        User::updateOrCreate(['email' => 'user@sipustaka.test'], [
            'name' => 'Anggota SiPustaka',
            'password' => 'password',
            'role' => User::ROLE_USER,
            'email_verified_at' => now(),
        ]);

        // Data contoh buku
        $buku = [
            ['judul' => 'Laravel: Up & Running', 'penulis' => 'Matt Stauffer', 'penerbit' => "O'Reilly Media", 'tahun_terbit' => 2023, 'stok' => 5],
            ['judul' => 'Clean Code', 'penulis' => 'Robert C. Martin', 'penerbit' => 'Prentice Hall', 'tahun_terbit' => 2008, 'stok' => 3],
            ['judul' => 'Basis Data', 'penulis' => 'Fathansyah', 'penerbit' => 'Informatika', 'tahun_terbit' => 2018, 'stok' => 7],
            ['judul' => 'Pemrograman Web dengan PHP', 'penulis' => 'Abdul Kadir', 'penerbit' => 'Andi', 'tahun_terbit' => 2019, 'stok' => 4],
            ['judul' => 'Rekayasa Perangkat Lunak', 'penulis' => 'Rosa A.S.', 'penerbit' => 'Informatika', 'tahun_terbit' => 2016, 'stok' => 6],
            ['judul' => 'Algoritma dan Struktur Data', 'penulis' => 'Rinaldi Munir', 'penerbit' => 'Informatika', 'tahun_terbit' => 2020, 'stok' => 2],
        ];
        foreach ($buku as $b) {
            Book::firstOrCreate(['judul' => $b['judul']], $b);
        }

        // Data contoh peminjaman (tanpa file bukti)
        $pinjam = [
            ['nama_peminjam' => 'Budi Santoso', 'judul_buku' => 'Clean Code', 'tanggal_pinjam' => '2026-11-03', 'tanggal_kembali' => '2026-11-10', 'status' => 'Dikembalikan'],
            ['nama_peminjam' => 'Siti Aminah', 'judul_buku' => 'Basis Data', 'tanggal_pinjam' => '2026-11-05', 'tanggal_kembali' => null, 'status' => 'Dipinjam'],
            ['nama_peminjam' => 'Rudi Hartono', 'judul_buku' => 'Laravel: Up & Running', 'tanggal_pinjam' => '2026-11-08', 'tanggal_kembali' => null, 'status' => 'Dipinjam'],
            ['nama_peminjam' => 'Dewi Lestari', 'judul_buku' => 'Rekayasa Perangkat Lunak', 'tanggal_pinjam' => '2026-11-09', 'tanggal_kembali' => '2026-11-12', 'status' => 'Dikembalikan'],
            ['nama_peminjam' => 'Andi Pratama', 'judul_buku' => 'Algoritma dan Struktur Data', 'tanggal_pinjam' => '2026-11-11', 'tanggal_kembali' => null, 'status' => 'Dipinjam'],
        ];
        foreach ($pinjam as $p) {
            Peminjaman::firstOrCreate(
                ['nama_peminjam' => $p['nama_peminjam'], 'judul_buku' => $p['judul_buku']],
                $p
            );
        }
    }
}
