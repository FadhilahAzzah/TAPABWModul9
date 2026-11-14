import { FlashMessage } from '@/components/sipustaka/flash-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type Book = { id: number; judul: string; penulis: string; penerbit: string; tahun_terbit: number; stok: number };
type Paginated = {
    data: Book[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    total: number;
};

export default function Index({ buku, filters }: { buku: Paginated; filters: { search: string } }) {
    const { auth } = usePage().props as unknown as { auth: { user: { role: string } } };
    const isAdmin = auth.user.role === 'admin';

    const [search, setSearch] = useState(filters.search ?? '');
    const firstRender = useRef(true);

    // Pencarian otomatis (debounce 400 ms)
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        const timer = setTimeout(() => {
            router.get('/buku', { search }, { preserveState: true, replace: true });
        }, 400);
        return () => clearTimeout(timer);
    }, [search]);

    const hapus = (b: Book) => {
        if (confirm(`Hapus buku "${b.judul}"?`)) {
            router.delete(`/buku/${b.id}`, { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Daftar Buku', href: '/buku' }]}>
            <Head title="Daftar Buku" />
            <div className="space-y-4 p-4">
                <FlashMessage />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">Daftar Buku</h1>
                    <div className="flex items-center gap-2">
                        <Input
                            className="w-64"
                            placeholder="Cari judul / penulis / penerbit..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {isAdmin && (
                            <Button asChild>
                                <Link href="/buku/create">Tambah Buku</Link>
                            </Button>
                        )}
                    </div>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-3">No</th>
                                <th className="p-3">Judul</th>
                                <th className="p-3">Penulis</th>
                                <th className="p-3">Penerbit</th>
                                <th className="p-3">Tahun</th>
                                <th className="p-3">Stok</th>
                                {isAdmin && <th className="p-3">Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {buku.data.length === 0 && (
                                <tr>
                                    <td colSpan={isAdmin ? 7 : 6} className="p-6 text-center text-muted-foreground">
                                        Data buku tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {buku.data.map((b, i) => (
                                <tr key={b.id} className="border-t">
                                    <td className="p-3">{(buku.from ?? 1) + i}</td>
                                    <td className="p-3 font-medium">{b.judul}</td>
                                    <td className="p-3">{b.penulis}</td>
                                    <td className="p-3">{b.penerbit}</td>
                                    <td className="p-3">{b.tahun_terbit}</td>
                                    <td className="p-3">{b.stok}</td>
                                    {isAdmin && (
                                        <td className="flex gap-2 p-3">
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={`/buku/${b.id}/edit`}>Ubah</Link>
                                            </Button>
                                            <Button size="sm" variant="destructive" onClick={() => hapus(b)}>
                                                Hapus
                                            </Button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Total {buku.total} buku</span>
                    <div className="flex flex-wrap gap-1">
                        {buku.links.map((l, i) =>
                            l.url ? (
                                <Link
                                    key={i}
                                    href={l.url}
                                    preserveScroll
                                    className={`rounded border px-3 py-1 ${l.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className="rounded border px-3 py-1 opacity-50"
                                    dangerouslySetInnerHTML={{ __html: l.label }}
                                />
                            ),
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
