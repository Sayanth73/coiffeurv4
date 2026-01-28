import { expect, test, describe, vi, beforeEach } from 'vitest';
import { getTenant } from './tenant';
import { createClient } from './supabase/server';

// Mock the supabase server client
vi.mock('./supabase/server', () => ({
    createClient: vi.fn()
}));

describe('Tenant Resolution', () => {
    const mockTenant = {
        id: '123',
        name: 'Demo Salon',
        slug: 'demo',
        primary_color: '#ff0000'
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('AC1: Should resolve existing tenant by slug', async () => {
        const mockSupabase = {
            from: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            or: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: mockTenant, error: null })
        };
        (createClient as any).mockResolvedValue(mockSupabase);

        const tenant = await getTenant('demo');

        expect(tenant).toEqual(mockTenant);
        expect(mockSupabase.from).toHaveBeenCalledWith('tenants');
        expect(mockSupabase.or).toHaveBeenCalledWith('slug.eq.demo,domain.eq.demo');
    });

    test('AC2: Should return null for non-existent tenant', async () => {
        const mockSupabase = {
            from: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            or: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
                data: null,
                error: { code: 'PGRST116', message: 'Not found' }
            })
        };
        (createClient as any).mockResolvedValue(mockSupabase);

        const tenant = await getTenant('not-found');

        expect(tenant).toBeNull();
    });

    test('Should handle unexpected errors gracefully', async () => {
        const mockSupabase = {
            from: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            or: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
                data: null,
                error: { code: 'UNKNOWN', message: 'DB Error' }
            })
        };
        (createClient as any).mockResolvedValue(mockSupabase);

        const tenant = await getTenant('error-case');

        expect(tenant).toBeNull();
    });
});
