const accounts = {
    owner: {
        name: 'Demo Super Admin',
        email: 'owner@example.test',
        role: 'Super Admin',
        type: 'Administrator',
    },
    admin: {
        name: 'Demo Administrator',
        email: 'admin@example.test',
        role: 'Admin',
        type: 'Administrator',
    },
    editor: {
        name: 'Demo Editor',
        email: 'editor@example.test',
        role: 'Editor',
        type: 'Administrator',
    },
    reader: {
        name: 'Demo Reader',
        email: 'reader@example.test',
        role: 'Reader',
        type: 'Reader',
    },
} as const;

type EventFields = { id: string; time: string; ip: string };

export type LoginRecord = EventFields & {
    account: { name: string; email: string; role: string; type: string };
    area: 'Admin' | 'Public blog';
    device: string;
    deviceType: 'Desktop' | 'Mobile';
    location: string;
};

export type AuditSeverity = 'Informational' | 'Warning' | 'Critical';
export type AuditEvent = EventFields & {
    actor: string;
    action: string;
    scope: 'Admin workspace' | 'Public blog';
    target: string;
    category: 'Content' | 'Access' | 'Settings';
    severity: AuditSeverity;
    description: string;
};

export const loginRecords: LoginRecord[] = [
    {
        id: 'LOGIN-008',
        account: accounts.owner,
        area: 'Admin',
        time: '2026-12-17T19:52:00Z',
        device: 'Chrome on Windows',
        deviceType: 'Desktop',
        location: 'Dhaka, Bangladesh',
        ip: '192.0.2.24',
    },
    {
        id: 'LOGIN-007',
        account: accounts.reader,
        area: 'Public blog',
        time: '2026-12-17T14:12:00Z',
        device: 'Safari on iOS',
        deviceType: 'Mobile',
        location: 'Chattogram, Bangladesh',
        ip: '198.51.100.42',
    },
    {
        id: 'LOGIN-006',
        account: accounts.admin,
        area: 'Admin',
        time: '2026-12-17T11:35:00Z',
        device: 'Chrome on macOS',
        deviceType: 'Desktop',
        location: 'Dhaka, Bangladesh',
        ip: '192.0.2.51',
    },
    {
        id: 'LOGIN-005',
        account: accounts.editor,
        area: 'Admin',
        time: '2026-12-17T09:48:00Z',
        device: 'Firefox on Windows',
        deviceType: 'Desktop',
        location: 'Sylhet, Bangladesh',
        ip: '203.0.113.18',
    },
    {
        id: 'LOGIN-004',
        account: accounts.reader,
        area: 'Public blog',
        time: '2026-12-16T15:02:00Z',
        device: 'Chrome on Android',
        deviceType: 'Mobile',
        location: 'Location unavailable',
        ip: '198.51.100.42',
    },
    {
        id: 'LOGIN-003',
        account: accounts.admin,
        area: 'Public blog',
        time: '2026-12-16T10:11:00Z',
        device: 'Chrome on macOS',
        deviceType: 'Desktop',
        location: 'Dhaka, Bangladesh',
        ip: '192.0.2.51',
    },
    {
        id: 'LOGIN-002',
        account: accounts.owner,
        area: 'Admin',
        time: '2026-12-15T12:20:00Z',
        device: 'Chrome on Windows',
        deviceType: 'Desktop',
        location: 'Dhaka, Bangladesh',
        ip: '192.0.2.24',
    },
    {
        id: 'LOGIN-001',
        account: accounts.editor,
        area: 'Admin',
        time: '2026-12-15T06:05:00Z',
        device: 'Firefox on Windows',
        deviceType: 'Desktop',
        location: 'Sylhet, Bangladesh',
        ip: '203.0.113.18',
    },
];

export const auditEvents: AuditEvent[] = [
    {
        id: 'AUD-008',
        actor: accounts.editor.name,
        action: 'Published post',
        scope: 'Admin workspace',
        target: 'Laravel and React blog',
        category: 'Content',
        severity: 'Informational',
        time: '2026-12-17T12:44:00Z',
        ip: '203.0.113.18',
        description:
            'The editor changed the post status from draft to published.',
    },
    {
        id: 'AUD-007',
        actor: accounts.owner.name,
        action: 'Updated role permissions',
        scope: 'Admin workspace',
        target: 'Editor role',
        category: 'Access',
        severity: 'Warning',
        time: '2026-12-17T11:42:00Z',
        ip: '192.0.2.24',
        description:
            'The administrator added publishing access to the Editor role.',
    },
    {
        id: 'AUD-006',
        actor: accounts.admin.name,
        action: 'Updated website settings',
        scope: 'Admin workspace',
        target: 'Company profile',
        category: 'Settings',
        severity: 'Informational',
        time: '2026-12-17T11:18:00Z',
        ip: '192.0.2.51',
        description: 'The administrator changed the public company tagline.',
    },
    {
        id: 'AUD-005',
        actor: accounts.admin.name,
        action: 'Removed administrator access',
        scope: 'Admin workspace',
        target: 'Former editor',
        category: 'Access',
        severity: 'Critical',
        time: '2026-12-16T10:33:00Z',
        ip: '192.0.2.51',
        description:
            'The administrator revoked workspace access for a sample account.',
    },
    {
        id: 'AUD-004',
        actor: accounts.editor.name,
        action: 'Updated post tags',
        scope: 'Admin workspace',
        target: 'An SEO checklist',
        category: 'Content',
        severity: 'Informational',
        time: '2026-12-16T09:12:00Z',
        ip: '203.0.113.18',
        description: 'The editor attached the Publishing tag to the article.',
    },
    {
        id: 'AUD-003',
        actor: accounts.admin.name,
        action: 'Hid comment',
        scope: 'Public blog',
        target: 'Comment #18',
        category: 'Content',
        severity: 'Warning',
        time: '2026-12-15T13:45:00Z',
        ip: '192.0.2.51',
        description:
            'A moderator hid a sample comment from the public discussion.',
    },
    {
        id: 'AUD-002',
        actor: accounts.editor.name,
        action: 'Created category',
        scope: 'Admin workspace',
        target: 'Design',
        category: 'Content',
        severity: 'Informational',
        time: '2026-12-15T07:22:00Z',
        ip: '203.0.113.18',
        description:
            'The editor created a category for editorial and interface design articles.',
    },
    {
        id: 'AUD-001',
        actor: accounts.owner.name,
        action: 'Invited administrator',
        scope: 'Admin workspace',
        target: 'Demo Editor',
        category: 'Access',
        severity: 'Informational',
        time: '2026-12-14T09:06:00Z',
        ip: '192.0.2.24',
        description:
            'The Super Admin invited a sample editor to the workspace.',
    },
];
