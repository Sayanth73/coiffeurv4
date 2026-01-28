import { expect, test, describe, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import middleware from './middleware';

// Mock NextResponse
vi.mock('next/server', async () => {
    const actual = await vi.importActual('next/server') as any;
    return {
        ...actual,
        NextResponse: {
            next: vi.fn(() => ({ type: 'next', cookies: { set: vi.fn() } })),
            rewrite: vi.fn((url) => ({
                url: typeof url === 'string' ? url : url.toString(),
                type: 'rewrite',
                cookies: { set: vi.fn() }
            })),
            redirect: vi.fn((url) => ({
                url: typeof url === 'string' ? url : url.toString(),
                type: 'redirect',
                cookies: { set: vi.fn() }
            }))
        }
    };
});

// Mock updateSession
vi.mock('@/lib/supabase/middleware', () => ({
    updateSession: vi.fn(async (req) => ({
        user: null,
        response: { type: 'next', cookies: { set: vi.fn() } }
    }))
}));

describe('Middleware Subdomain Routing', () => {
    const rootDomain = 'coiffeur.com';
    process.env.NEXT_PUBLIC_ROOT_DOMAIN = rootDomain;

    test('AC1: Should rewrite production subdomain to tenant route', async () => {
        const req = new NextRequest('https://demo.coiffeur.com/book');
        req.headers.set('host', 'demo.coiffeur.com');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/demo/book'
            })
        );
    });

    test('Case Sensitivity: Should handle uppercase subdomains', async () => {
        const req = new NextRequest('https://DEMO.coiffeur.com/BOOK');
        req.headers.set('host', 'DEMO.coiffeur.com');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/demo/BOOK' // Subdomain is lowercased, path remains same
            })
        );
    });

    test('AC2: Should use x-tenant header on localhost', async () => {
        const req = new NextRequest('http://localhost:3000/some-path');
        req.headers.set('host', 'localhost:3000');
        req.headers.set('x-tenant', 'demo');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/demo/some-path'
            })
        );
    });

    test('AC2: Should use tenant query param on localhost', async () => {
        const req = new NextRequest('http://localhost:3000/path?tenant=demo');
        req.headers.set('host', 'localhost:3000');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/demo/path'
            })
        );
    });

    test('Should preserve other query params while removing tenant', async () => {
        const req = new NextRequest('http://localhost:3000/path?tenant=demo&foo=bar&baz=1');
        req.headers.set('host', 'localhost:3000');

        await middleware(req);

        // Check that foo=bar and baz=1 are preserved and tenant is gone
        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/demo/path',
                search: '?foo=bar&baz=1'
            })
        );
    });

    test('Should route to app dashboard when subdomain is app', async () => {
        const req = new NextRequest('https://app.coiffeur.com/settings');
        req.headers.set('host', 'app.coiffeur.com');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/app/settings'
            })
        );
    });

    test('Should route to main site when no subdomain provided', async () => {
        const req = new NextRequest('https://coiffeur.com/');
        req.headers.set('host', 'coiffeur.com');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/site'
            })
        );
    });

    test('Should route to main site when subdomain is www', async () => {
        const req = new NextRequest('https://www.coiffeur.com/');
        req.headers.set('host', 'www.coiffeur.com');

        await middleware(req);

        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/site'
            })
        );
    });

    test('Should reject invalid tenant characters (security)', async () => {
        const req = new NextRequest('http://localhost:3000/');
        req.headers.set('host', 'localhost:3000');
        req.headers.set('x-tenant', '../app');

        await middleware(req);

        // Should fall back to main site (/site) because tenant is invalid
        expect(NextResponse.rewrite).toHaveBeenCalledWith(
            expect.objectContaining({
                pathname: '/site'
            })
        );
    });
});
