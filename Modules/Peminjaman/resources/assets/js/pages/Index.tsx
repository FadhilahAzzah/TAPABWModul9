import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { FormEvent, useEffect, useRef, useState } from 'react';

type Peminjaman = {
    id: number;
    nama_peminjam: string;
    judul_buku: string;
    tanggal_pinjam: string;
    tanggal_kembali: string | null;
    status: 'Dipinjam' | 'Dikembalikan';
    bukti_path: string | null;
    bukti_url: string | null;
};

const emptyForm = { nama_peminjam: '', judul_buku: '', tanggal_pinjam: '', tanggal_kembali: '', status: 'Dipinjam' };

function xsrfToken(): string {
    const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
}

/** Pembungkus fetch(): semua operasi modul ini memakai AJAX, tanpa pindah halaman. */
async function api(url: string, options: RequestInit = {}) {
    const res = await fetch(url, {
        credentials: 'same-origin',
        ...options,
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrfToken(),
            ...(options.headers ?? {}),
        },
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, json };
}

export default function Index() {
    const [items, setItems] = useState<Peminjaman[]>([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState<Record<string, string>>(emptyForm);
    const [file, setFile] = useState<File | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [detail, setDetail] = useState<Peminjaman | null>(null);
    const [saving, setSaving] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    const load = async () => {
        setLoading(true);
        const r = await api('/peminjaman/data');
        if (r.ok) setItems(r.json.data);
        setLoading(false);
    };

    useEffect(() => {
        load();
    }, []);

    const resetForm = () => {
        setForm(emptyForm);
        setFile(null);
        setEditingId(null);
        setErrors({});
        if (fileInput.current) fileInput.current.value = '';
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setErrors({});
        setMessage(null);

        const payload = new FormData();
        Object.entries(form).forEach(([k, v]) => payload.append(k, v));
        if (file) payload.append('bukti', file);
        if (editingId) payload.append('_method', 'PUT'); // method spoofing agar multipart terbaca Laravel

        const r = await api(editingId ? `/peminjaman/data/${editingId}` : '/peminjaman/data', {
            method: 'POST',
            body: payload,
        });

        if (r.status === 422) {
            // Error validasi 422 ditampilkan di bawah setiap input
            const flat: Record<string, string> = {};
            Object.entries(r.json.errors ?? {}).forEach(([k, v]) => (flat[k] = (v as string[])[0]));
            setErrors(flat);
        } else if (r.ok) {
            setMessage({ type: 'success', text: r.json.message });
            resetForm();
            await load();
        } else {
            setMessage({ type: 'error', text: r.json.message ?? 'Terjadi kesalahan pada server.' });
        }
        setSaving(false);
    };

    const tampil = async (id: number) => {
        const r = await api(`/peminjaman/data/${id}`);
        if (r.ok) setDetail(r.json.data);
    };

    const ubah = async (id: number) => {
        const r = await api(`/peminjaman/data/${id}`);
        if (!r.ok) return;
        const d: Peminjaman = r.json.data;
        setForm({
            nama_peminjam: d.nama_peminjam,
            judul_buku: d.judul_buku,
            tanggal_pinjam: d.tanggal_pinjam,
            tanggal_kembali: d.tanggal_kembali ?? '',
            status: d.status,
        });
        setFile(null);
        if (fileInput.current) fileInput.current.value = '';
        setEditingId(id);
        setErrors({});
        setMessage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const hapus = async (p: Peminjaman) => {
        if (!confirm(`Hapus peminjaman oleh ${p.nama_peminjam}?`)) return;
        const r = await api(`/peminjaman/data/${p.id}`, { method: 'DELETE' });
        if (r.ok) {
            setMessage({ type: 'success', text: r.json.message });
            if (editingId === p.id) resetForm();
            if (detail?.id === p.id) setDetail(null);
            await load();
        } else {
            setMessage({ type: 'error', text: r.json.message ?? 'Gagal menghapus data.' });
        }
    };

    const field = (name: string, label: string, type = 'text') => (
        <div className="space-y-1">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
            {errors[name] && <p className="text-sm text-red-600">{errors[name]}</p>}
        </div>
    );

    return (
        <AppLayout breadcrumbs={[{ title: 'Peminjaman', href: '/peminjaman' }]}>
            <Head title="Peminjaman" />
            <div className="space-y-4 p-4">
                <h1 className="text-xl font-semibold">Peminjaman Buku (AJAX)</h1>

                {message && (
                    <div
                        className={`rounded-md border px-4 py-2 text-sm ${
                            message.type === 'success'
                                ? 'border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200'
                                : 'border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200'
                        }`}
                    >
                        {message.text}
                    </div>
                )}

                <form onSubmit={submit} className="grid gap-4 rounded-lg border p-4 md:grid-cols-2">
                    <h2 className="font-medium md:col-span-2">{editingId ? 'Ubah Peminjaman' : 'Tambah Peminjaman'}</h2>
                    {field('nama_peminjam', 'Nama Peminjam')}
                    {field('judul_buku', 'Judul Buku')}
                    {field('tanggal_pinjam', 'Tanggal Pinjam', 'date')}
                    {field('tanggal_kembali', 'Tanggal Kembali', 'date')}

                    <div className="space-y-1">
                        <Label htmlFor="status">Status</Label>
                        <select
                            id="status"
                            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                            <option value="Dipinjam">Dipinjam</option>
                            <option value="Dikembalikan">Dikembalikan</option>
                        </select>
                        {errors.status && <p className="text-sm text-red-600">{errors.status}</p>}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="bukti">Foto Bukti (jpg/png/pdf, maks 2 MB)</Label>
                        <Input id="bukti" type="file" ref={fileInput} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                        {editingId && <p className="text-xs text-muted-foreground">Kosongkan jika tidak ingin mengganti file.</p>}
                        {errors.bukti && <p className="text-sm text-red-600">{errors.bukti}</p>}
                    </div>

                    <div className="flex gap-2 md:col-span-2">
                        <Button type="submit" disabled={saving}>
                            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah'}
                        </Button>
                        {editingId && (
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Batal
                            </Button>
                        )}
                    </div>
                </form>

                {detail && (
                    <div className="rounded-lg border bg-muted/30 p-4 text-sm">
                        <div className="mb-2 flex items-center justify-between">
                            <h2 className="font-medium">Detail Peminjaman #{detail.id}</h2>
                            <Button size="sm" variant="outline" onClick={() => setDetail(null)}>
                                Tutup
                            </Button>
                        </div>
                        <dl className="grid grid-cols-[150px_1fr] gap-1">
                            <dt>Nama Peminjam</dt><dd>{detail.nama_peminjam}</dd>
                            <dt>Judul Buku</dt><dd>{detail.judul_buku}</dd>
                            <dt>Tanggal Pinjam</dt><dd>{detail.tanggal_pinjam}</dd>
                            <dt>Tanggal Kembali</dt><dd>{detail.tanggal_kembali ?? '-'}</dd>
                            <dt>Status</dt><dd>{detail.status}</dd>
                            <dt>File Bukti</dt>
                            <dd>
                                {detail.bukti_url ? (
                                    <a href={detail.bukti_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">
                                        Buka file
                                    </a>
                                ) : (
                                    '-'
                                )}
                            </dd>
                        </dl>
                    </div>
                )}

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-3">No</th>
                                <th className="p-3">Peminjam</th>
                                <th className="p-3">Judul Buku</th>
                                <th className="p-3">Tgl Pinjam</th>
                                <th className="p-3">Tgl Kembali</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Bukti</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">Memuat data...</td></tr>
                            )}
                            {!loading && items.length === 0 && (
                                <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">Belum ada data peminjaman.</td></tr>
                            )}
                            {items.map((p, i) => (
                                <tr key={p.id} className="border-t">
                                    <td className="p-3">{i + 1}</td>
                                    <td className="p-3 font-medium">{p.nama_peminjam}</td>
                                    <td className="p-3">{p.judul_buku}</td>
                                    <td className="p-3">{p.tanggal_pinjam}</td>
                                    <td className="p-3">{p.tanggal_kembali ?? '-'}</td>
                                    <td className="p-3">
                                        <span className={`rounded px-2 py-0.5 text-xs ${p.status === 'Dipinjam' ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        {p.bukti_url ? (
                                            <a href={p.bukti_url} target="_blank" rel="noreferrer" className="text-blue-600 underline">Lihat</a>
                                        ) : (
                                            '-'
                                        )}
                                    </td>
                                    <td className="flex gap-2 p-3">
                                        <Button size="sm" variant="outline" onClick={() => tampil(p.id)}>Detail</Button>
                                        <Button size="sm" variant="outline" onClick={() => ubah(p.id)}>Ubah</Button>
                                        <Button size="sm" variant="destructive" onClick={() => hapus(p)}>Hapus</Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
