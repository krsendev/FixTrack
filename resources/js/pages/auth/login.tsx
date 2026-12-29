import { Form, Head } from '@inertiajs/react';
import { Shield, User, Wrench } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const DEMO_ACCOUNTS = [
    { role: 'Admin', email: 'admin@fixtrack.test', icon: Shield },
    { role: 'Teknisi', email: 'budi.tech@fixtrack.test', icon: Wrench },
    { role: 'Pelanggan', email: 'andi@fixtrack.test', icon: User },
];

export default function Login({ status, canResetPassword }: Props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const fillDemo = (demoEmail: string) => {
        setEmail(demoEmail);
        setPassword('password');
    };

    return (
        <>
            <Head title="Masuk" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-1.5">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-1.5">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Kata sandi</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-xs"
                                            tabIndex={5}
                                        >
                                            Lupa sandi?
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox id="remember" name="remember" tabIndex={3} />
                                <Label htmlFor="remember" className="text-sm font-normal text-muted-foreground">
                                    Ingat saya
                                </Label>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                tabIndex={4}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Masuk
                            </Button>
                        </div>

                        <div className="border-t border-border pt-4">
                            <p className="mb-2.5 text-center text-xs text-muted-foreground">
                                Coba masuk dengan akun demo
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                                {DEMO_ACCOUNTS.map(({ role, email: demoEmail, icon: Icon }) => (
                                    <button
                                        key={demoEmail}
                                        type="button"
                                        onClick={() => fillDemo(demoEmail)}
                                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent hover:text-primary"
                                    >
                                        <Icon className="size-4" />
                                        {role}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <p className="text-center text-sm text-muted-foreground">
                            Belum punya akun?{' '}
                            <TextLink href={register()} tabIndex={6}>
                                Daftar
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-4 text-center text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Masuk ke FixTrack',
    description: 'Masuk untuk memantau atau mengelola servis perangkat Anda.',
};
