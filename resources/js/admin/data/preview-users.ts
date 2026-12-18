export const userStatuses = ['Active', 'Pending', 'Suspended'] as const;
export const userRoles = [
    'Administrator',
    'Editor',
    'Author',
    'Reader',
] as const;

export type UserStatus = (typeof userStatuses)[number];
export type UserRole = (typeof userRoles)[number];

export type UserDraft = {
    name: string;
    email: string;
    phone: string;
    role: UserRole;
    status: UserStatus;
    timezone: string;
    locale: string;
};

export type PreviewUser = UserDraft & { id: string; lastLogin: string | null };

export const newUserDraft: UserDraft = {
    name: '',
    email: '',
    phone: '',
    role: 'Reader',
    status: 'Pending',
    timezone: 'Asia/Dhaka',
    locale: 'en',
};

const sampleAccounts = [
    ['Ayesha Rahman', 'ayesha', 'Administrator', 'Active', '2026-12-04'],
    ['Daniel Chen', 'daniel', 'Editor', 'Active', '2026-12-03'],
    ['Farah Ahmed', 'farah', 'Author', 'Active', '2026-12-02'],
    ['Maya Patel', 'maya', 'Reader', 'Pending', null],
    ['Omar Hasan', 'omar', 'Author', 'Suspended', '2026-11-20'],
    ['Leena Chowdhury', 'leena', 'Editor', 'Active', '2026-12-04'],
    ['Sara Islam', 'sara', 'Reader', 'Active', '2026-11-30'],
    ['Rafi Karim', 'rafi', 'Reader', 'Pending', null],
    ['Nadia Kabir', 'nadia', 'Author', 'Active', '2026-12-01'],
    ['Jamal Ali', 'jamal', 'Reader', 'Suspended', '2026-11-24'],
    ['Ishrat Noor', 'ishrat', 'Author', 'Active', '2026-12-01'],
    ['Tania Roy', 'tania', 'Reader', 'Active', '2026-11-28'],
] as const;

export const previewUsers: PreviewUser[] = sampleAccounts.map(
    ([name, email, role, status, lastLogin], index) => ({
        ...newUserDraft,
        id: 'U-' + String(index + 1).padStart(3, '0'),
        name,
        email: email + '@example.test',
        role,
        status,
        lastLogin,
    }),
);

const lastLoginFormatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeZone: 'UTC',
});

export function formatLastLogin(lastLogin: PreviewUser['lastLogin']) {
    return lastLogin ? lastLoginFormatter.format(new Date(lastLogin)) : 'Never';
}
