import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Calendar,
    Check,
    CheckCircle2,
    CheckSquare,
    Lock,
    Smartphone,
    Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { login, register } from '@/routes';
import { request as passwordRequest } from '@/routes/password';

type Props = {
    canResetPassword?: boolean;
};

const sampleItems = [
    {
        id: 1,
        text: 'Finalize onboarding copy & empty states',
        done: false,
        due: 'Due today',
        dueTone: 'amber' as const,
    },
    {
        id: 2,
        text: 'Verify mobile layout on small screens',
        done: false,
        due: 'Overdue · Yesterday',
        dueTone: 'red' as const,
    },
    {
        id: 3,
        text: 'Share live HTTPS URL with the team',
        done: false,
        due: 'In 2 days',
        dueTone: 'muted' as const,
    },
    {
        id: 4,
        text: 'Set up authentication & hashed passwords',
        done: true,
        due: null,
        dueTone: null,
    },
    {
        id: 5,
        text: 'Create database migrations for lists & items',
        done: true,
        due: null,
        dueTone: null,
    },
];

export default function Welcome({ canResetPassword = true }: Props) {
    const { auth, name } = usePage().props;
    const appName = typeof name === 'string' && name.trim() ? name : 'Taskly';

    return (
        <>
            <Head title="Organize your day" />

            <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
                {/* Subtle ambient background accents */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
                >
                    <div className="absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/8 blur-3xl dark:bg-primary/15" />
                    <div className="absolute right-[-120px] bottom-[-120px] h-[360px] w-[360px] rounded-full bg-emerald-500/8 blur-3xl dark:bg-emerald-500/12" />
                </div>

                {/* Navigation */}
                <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
                        >
                            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                                <CheckSquare className="size-4.5" />
                            </span>
                            <span>{appName}</span>
                        </Link>

                        <nav
                            aria-label="Primary"
                            className="flex items-center gap-2 sm:gap-3"
                        >
                            {auth.user ? (
                                <Button asChild size="sm">
                                    <Link href="/lists">
                                        Open my lists
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href={login()}>Sign in</Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href={register()}>
                                            Create account
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Main hero */}
                <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-16 px-4 py-14 sm:px-6 md:py-20 lg:px-8">
                    <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
                        {/* Left copy & CTAs */}
                        <div className="flex flex-col items-start gap-6">
                            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs">
                                <Sparkles className="size-3.5 text-primary" />
                                Simple, private to-do lists for every device
                            </div>

                            <div className="space-y-4">
                                <h1 className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                                    Keep your day clear, focused, and moving.
                                </h1>
                                <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                    Create separate lists for work, home, and
                                    projects. Track open items, set due dates,
                                    and check things off effortlessly—your tasks
                                    stay synced and strictly private to your
                                    account.
                                </p>
                            </div>

                            {/* Primary action buttons */}
                            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                                {auth.user ? (
                                    <Button
                                        asChild
                                        size="lg"
                                        className="w-full sm:w-auto"
                                    >
                                        <Link href="/lists">
                                            Go to my lists
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            size="lg"
                                            className="w-full sm:w-auto"
                                        >
                                            <Link href={register()}>
                                                Create an account
                                                <ArrowRight className="size-4" />
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="lg"
                                            className="w-full sm:w-auto"
                                        >
                                            <Link href={login()}>Sign in</Link>
                                        </Button>
                                    </>
                                )}
                            </div>

                            {/* Secondary auth links */}
                            {!auth.user && (
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                    {canResetPassword && (
                                        <Link
                                            href={passwordRequest()}
                                            className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                                        >
                                            Forgot your password?
                                        </Link>
                                    )}
                                    <span className="inline-flex items-center gap-1.5">
                                        <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                        Free account · No setup required
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Right illustrative preview card (static, no real user data) */}
                        <div className="relative mx-auto w-full max-w-lg lg:mx-0">
                            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/5 dark:shadow-black/30">
                                {/* Card window header */}
                                <div className="flex items-center justify-between border-b border-border bg-muted/40 px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-full bg-rose-400/80" />
                                        <span className="size-2.5 rounded-full bg-amber-400/80" />
                                        <span className="size-2.5 rounded-full bg-emerald-400/80" />
                                    </div>
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Product Launch
                                    </span>
                                    <Badge
                                        variant="secondary"
                                        className="text-xs tabular-nums"
                                    >
                                        3 open
                                    </Badge>
                                </div>

                                {/* Preview task list */}
                                <div className="divide-y divide-border">
                                    {sampleItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`flex items-start gap-3 px-5 py-3.5 ${
                                                item.done ? 'bg-muted/30' : ''
                                            }`}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                                                    item.done
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-input bg-background'
                                                }`}
                                            >
                                                {item.done && (
                                                    <Check className="size-3 stroke-[2.5]" />
                                                )}
                                            </span>
                                            <div className="min-w-0 flex-1 space-y-1">
                                                <p
                                                    className={`text-sm leading-snug ${
                                                        item.done
                                                            ? 'text-muted-foreground line-through'
                                                            : 'text-foreground'
                                                    }`}
                                                >
                                                    {item.text}
                                                </p>
                                                {item.due && (
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                            item.dueTone ===
                                                            'red'
                                                                ? 'bg-destructive/15 text-destructive'
                                                                : item.dueTone ===
                                                                    'amber'
                                                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                                                                  : 'bg-muted text-muted-foreground'
                                                        }`}
                                                    >
                                                        <Calendar className="size-3" />
                                                        {item.due}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Preview footer */}
                                <div className="flex items-center justify-between border-t border-border bg-muted/20 px-5 py-3 text-xs text-muted-foreground">
                                    <span>All · Open · Done</span>
                                    <span className="tabular-nums">
                                        2 completed
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Feature highlights */}
                    <section
                        aria-label="Features"
                        className="grid gap-4 sm:grid-cols-3"
                    >
                        <div className="rounded-xl border border-border bg-card/80 p-5 shadow-2xs">
                            <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Lock className="size-4.5" />
                            </div>
                            <h2 className="text-sm font-semibold text-foreground">
                                Private & secure
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                Every list and task belongs strictly to your
                                account, protected by hashed passwords and
                                server-side authorization.
                            </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card/80 p-5 shadow-2xs">
                            <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                                <Smartphone className="size-4.5" />
                            </div>
                            <h2 className="text-sm font-semibold text-foreground">
                                Synced everywhere
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                Log in from your phone, laptop, or tablet and
                                pick up right where you left off with live
                                server persistence.
                            </p>
                        </div>

                        <div className="rounded-xl border border-border bg-card/80 p-5 shadow-2xs">
                            <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                <CheckSquare className="size-4.5" />
                            </div>
                            <h2 className="text-sm font-semibold text-foreground">
                                Fast & distraction-free
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                Add tasks, edit inline, filter by open or done,
                                highlight overdue dates, and clear completed
                                items in one click.
                            </p>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-border/60 bg-background/60">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
                        <p>{appName} — Simple, secure task management.</p>
                        <div className="flex flex-wrap items-center gap-4">
                            {auth.user ? (
                                <Link
                                    href="/lists"
                                    className="transition-colors hover:text-foreground"
                                >
                                    My Lists
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="transition-colors hover:text-foreground"
                                    >
                                        Sign in
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="transition-colors hover:text-foreground"
                                    >
                                        Create account
                                    </Link>
                                    {canResetPassword && (
                                        <Link
                                            href={passwordRequest()}
                                            className="transition-colors hover:text-foreground"
                                        >
                                            Forgot password
                                        </Link>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
