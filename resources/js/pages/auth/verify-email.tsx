import { Head } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { logout } from '@/routes';

export default function VerifyEmail() {
    return (
        <>
            <Head title="Email verification" />
            <div className="space-y-4 text-center">
                <p className="text-sm text-muted-foreground">
                    Email verification is not required for this app.
                </p>
                <TextLink href={logout()} className="mx-auto block text-sm">
                    Log out
                </TextLink>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Email verification',
    description: 'Your account is ready to use.',
};
