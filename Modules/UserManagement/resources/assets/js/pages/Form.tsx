import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';

type U = { id: number; name: string; email: string; role: 'admin' | 'user' };

export default function Form({ managedUser }: { managedUser: U | null }) {
    const { auth } = usePage().props as unknown as { auth: { user: { id: number } } };
    const editingSelf = managedUser?.id === auth.user.id;

    const form = useForm({
        name: managedUser?.name ?? '',
        email: managedUser?.email ?? '',
        role: managedUser?.role ?? 'user',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (managedUser) form.put(`/users/${managedUser.id}`);
        else form.post('/users');
    };

    const title = managedUser ? 'Ubah User' : 'Tambah User';

    return (
        <AppLayout breadcrumbs={[{ title: 'Manajemen User', href: '/users' }, { title, href: '#' }]}>
            <Head title={title} />
            <div className="max-w-xl space-y-4 p-4">
                <h1 className="text-xl font-semibold">{title}</h1>
                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-1">
                        <Label htmlFor="name">Nama</Label>
                        <Input id="name" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                        {form.errors.name && <p className="text-sm text-red-600">{form.errors.name}</p>}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                        {form.errors.email && <p className="text-sm text-red-600">{form.errors.email}</p>}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="role">Role</Label>
                        <select
                            id="role"
                            className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                            value={form.data.role}
                            onChange={(e) => form.setData('role', e.target.value as 'admin' | 'user')}
                        >
                            <option value="admin">admin</option>
                            <option value="user">user</option>
                        </select>
                        {editingSelf && <p className="text-xs text-muted-foreground">Role akun Anda sendiri tidak dapat diubah.</p>}
                        {form.errors.role && <p className="text-sm text-red-600">{form.errors.role}</p>}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="password">Password {managedUser && <span className="text-xs text-muted-foreground">(kosongkan jika tidak diganti)</span>}</Label>
                        <Input id="password" type="password" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                        {form.errors.password && <p className="text-sm text-red-600">{form.errors.password}</p>}
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="password_confirmation">Konfirmasi Password</Label>
                        <Input id="password_confirmation" type="password" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                    </div>

                    <div className="flex gap-2">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Menyimpan...' : 'Simpan'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link href="/users">Batal</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
