import { FlashMessage } from '@/components/sipustaka/flash-message';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type U = { id: number; name: string; email: string; role: 'admin' | 'user' };
type Paginated = {
    data: U[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    total: number;
};

export default function Index({ users, filters }: { users: Paginated; filters: { search: string } }) {
    const { auth } = usePage().props as unknown as { auth: { user: { id: number } } };
    const [search, setSearch] = useState(filters.search ?? '');
    const firstRender = useRef(true);

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        const t = setTimeout(() => router.get('/users', { search }, { preserveState: true, replace: true }), 400);
        return () => clearTimeout(t);
    }, [search]);

    const hapus = (u: U) => {
        if (confirm(`Hapus user "${u.name}"?`)) router.delete(`/users/${u.id}`, { preserveScroll: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Manajemen User', href: '/users' }]}>
            <Head title="Manajemen User" />
            <div className="space-y-4 p-4">
                <FlashMessage />
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="text-xl font-semibold">Manajemen User</h1>
                    <div className="flex items-center gap-2">
                        <Input className="w-64" placeholder="Cari nama / email..." value={search} onChange={(e) => setSearch(e.target.value)} />
                        <Button asChild>
                            <Link href="/users/create">Tambah User</Link>
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-3">No</th>
                                <th className="p-3">Nama</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data.map((u, i) => {
                                const self = u.id === auth.user.id;
                                return (
                                    <tr key={u.id} className="border-t">
                                        <td className="p-3">{(users.from ?? 1) + i}</td>
                                        <td className="p-3 font-medium">
                                            {u.name} {self && <span className="text-xs text-muted-foreground">(Anda)</span>}
                                        </td>
                                        <td className="p-3">{u.email}</td>
                                        <td className="p-3">
                                            <span className={`rounded px-2 py-0.5 text-xs ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-sky-100 text-sky-800'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="flex gap-2 p-3">
                                            <Button asChild size="sm" variant="outline">
                                                <Link href={`/users/${u.id}/edit`}>Ubah</Link>
                                            </Button>
                                            <Button size="sm" variant="destructive" disabled={self} onClick={() => hapus(u)} title={self ? 'Tidak dapat menghapus akun sendiri' : ''}>
                                                Hapus
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">Total {users.total} user</span>
                    <div className="flex flex-wrap gap-1">
                        {users.links.map((l, i) =>
                            l.url ? (
                                <Link key={i} href={l.url} preserveScroll className={`rounded border px-3 py-1 ${l.active ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`} dangerouslySetInnerHTML={{ __html: l.label }} />
                            ) : (
                                <span key={i} className="rounded border px-3 py-1 opacity-50" dangerouslySetInnerHTML={{ __html: l.label }} />
                            ),
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
