import { Form } from '@inertiajs/react';
import AdminAuthCard from '@/admin/layouts/admin-auth-card';
import InputError from '@/shared/components/input-error';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { password } from '@/routes/admin/security';

export default function Security() {
    return (
        <AdminAuthCard
            authenticated
            title="Change password"
            description="Enter your current password to update your administrator sign-in."
        >
            <Form
                action={password()}
                resetOnSuccess
                resetOnError
                className="space-y-4"
            >
                {({ errors, processing }) => (
                    <>
                        <div className="space-y-2">
                            <Label htmlFor="current-password">
                                Current password
                            </Label>
                            <Input
                                id="current-password"
                                name="current_password"
                                type="password"
                                autoComplete="current-password"
                                aria-invalid={Boolean(errors.current_password)}
                                aria-describedby={
                                    errors.current_password
                                        ? 'current-password-error'
                                        : undefined
                                }
                                required
                            />
                            <InputError
                                id="current-password-error"
                                message={errors.current_password}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="new-password">
                                New password (12+ characters)
                            </Label>
                            <Input
                                id="new-password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password
                                        ? 'new-password-error'
                                        : undefined
                                }
                                minLength={12}
                                required
                            />
                            <InputError
                                id="new-password-error"
                                message={errors.password}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirm-new-password">
                                Confirm new password
                            </Label>
                            <Input
                                id="confirm-new-password"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                required
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="w-full sm:w-auto"
                        >
                            {processing ? 'Updating…' : 'Update password'}
                        </Button>
                    </>
                )}
            </Form>
        </AdminAuthCard>
    );
}
