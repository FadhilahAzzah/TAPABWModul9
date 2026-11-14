<?php

namespace Modules\Buku\Models;

use Illuminate\Database\Eloquent\Model;

class Book extends Model
{
    protected $table = 'buku';

    protected $fillable = ['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok'];

    protected function casts(): array
    {
        return [
            'tahun_terbit' => 'integer',
            'stok' => 'integer',
        ];
    }
}
