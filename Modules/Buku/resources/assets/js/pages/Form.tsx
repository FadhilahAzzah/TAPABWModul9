import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

type Book = { id: number; judul: string; penulis: string; penerbit: string; tahun_terbit: number; stok: number };

const fields = [
    { name: 'judul', label: 'Judul', type: 'text' },
    { name: 'penulis', label: 'Penulis', type: 'text' },
    { name: 'penerbit', label: 'Penerbit', type: 'text' },
    { name: 'tahun_terbit', label: 'Tahun Terbit', type: 'number' },
    { name: 'stok', label: 'Stok', type: 'number' },
] as const;

export default function Form({ buku }: { buku: Book | null }) {
    const form = useForm({
        judul: buku?.judul ?? '',
        penulis: buku?.penulis ?? '',
        penerbit: buku?.penerbit ?? '',
        tahun_terbit: buku?.tahun_terbit?.toString() ?? '',
        stok: buku?.stok?.toString() ?? '0',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (buku) {
            form.put(`/buku/${buku.id}`);
        } else {
            form.post('/buku');
        }
    };

    const title = buku ? 'Ubah Buku' : 'Tambah Buku';

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Daftar Buku', href: '/buku' },
                { title, href: '#' },
            ]}
        >
            <Head title={title} />
            <div className="max-w-xl space-y-4 p-4">
                <h1 className="text-xl font-semibold">{title}</h1>

                <form onSubmit={submit} className="space-y-4">
                    {fields.map((f) => (
                        <div key={f.name} className="space-y-1">
                            <Label htmlFor={f.name}>{f.label}</Label>
                            <Input
                                id={f.name}
                                type={f.type}
                                value={form.data[f.name]}
                                onChange={(e) => form.setData(f.name, e.target.value)}
                            />
                            {form.errors[f.name] && <p className="text-sm text-red-600">{form.errors[f.name]}</p>}
                        </div>
                    ))}

                    <div className="flex gap-2">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : 'Simpan'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/buku">Batal</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
