import { describe, expect, test, vi } from 'vitest';
import {plugin} from "./index";
import type { HttpRequest } from "@yaakapp/api";

// Mock HttpRequest para testing
const createMockHttpRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
    model: "http_request",
    id: "test-id",
    createdAt: "2023-01-01T00:00:00Z",
    updatedAt: "2023-01-01T00:00:00Z",
    workspaceId: "workspace-id",
    folderId: null,
    method: "GET",
    url: "https://api.example.com/users",
    headers: [],
    urlParameters: [],
    body: {},
    bodyType: null,
    authentication: {},
    authenticationType: null,
    description: "",
    name: "Test Request",
    sortPriority: 0,
    ...overrides
});

describe('Copy as Python requests Plugin', () => {
    test('Exports plugin object with correct structure', () => {
        expect(plugin).toBeTypeOf('object');
        expect(plugin.httpRequestActions).toHaveLength(1);
        expect(plugin.httpRequestActions![0].label).toBe('Copy as Python requests');
        expect(plugin.httpRequestActions![0].icon).toBe('copy');
    });

    test('Generates basic GET request code', async () => {
        const httpRequest = createMockHttpRequest();
        
        // Mock clipboard, toast, and httpRequest.render
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(httpRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest });

        expect(mockClipboard.copyText).toHaveBeenCalledWith(
            expect.stringContaining('import requests')
        );
        expect(mockClipboard.copyText).toHaveBeenCalledWith(
            expect.stringContaining('url = "https://api.example.com/users"')
        );
        expect(mockClipboard.copyText).toHaveBeenCalledWith(
            expect.stringContaining('response = requests.request("GET", url)')
        );
    });

    test('Generates POST request with JSON body', async () => {
        const httpRequest = createMockHttpRequest({
            method: "POST",
            bodyType: "json",
            body: { name: "John", email: "john@example.com" },
            headers: [
                { name: "Content-Type", value: "application/json", enabled: true }
            ]
        });
        
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(httpRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest });

        const generatedCode = mockClipboard.copyText.mock.calls[0][0];
        
        expect(generatedCode).toContain('import requests');
        expect(generatedCode).toContain('import json');
        expect(generatedCode).toContain('payload = json.dumps(');
        expect(generatedCode).toContain('"name": "John"');
        expect(generatedCode).toContain('"email": "john@example.com"');
        expect(generatedCode).toContain('headers = {');
        expect(generatedCode).toContain('"Content-Type": "application/json"');
        expect(generatedCode).toContain('response = requests.request("POST", url, headers=headers, data=payload)');
    });

    test('Generates request with query parameters', async () => {
        const httpRequest = createMockHttpRequest({
            urlParameters: [
                { name: "page", value: "1", enabled: true },
                { name: "limit", value: "10", enabled: true },
                { name: "disabled", value: "test", enabled: false }
            ]
        });
        
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(httpRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest });

        const generatedCode = mockClipboard.copyText.mock.calls[0][0];
        
        expect(generatedCode).toContain('params = {"page": "1", "limit": "10"}');
        expect(generatedCode).not.toContain('"disabled": "test"');
        expect(generatedCode).toContain('response = requests.request("GET", url, params=params)');
    });

    test('Handles headers with special characters', async () => {
        const httpRequest = createMockHttpRequest({
            headers: [
                { name: "Authorization", value: 'Bearer token"with"quotes', enabled: true },
                { name: "Custom-Header", value: "value\nwith\nnewlines", enabled: true }
            ]
        });
        
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(httpRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest });

        const generatedCode = mockClipboard.copyText.mock.calls[0][0];
        
        expect(generatedCode).toContain('Bearer token\\"with\\"quotes');
        expect(generatedCode).toContain('value\\nwith\\nnewlines');
    });

    test('Shows success toast after copying', async () => {
        const httpRequest = createMockHttpRequest();
        
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(httpRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest });

        expect(mockToast.show).toHaveBeenCalledWith({
            color: "success",
            message: "Python requests code copied to clipboard!"
        });
    });

    test('Resolves environment variables', async () => {
        // Request con variables de entorno sin resolver
        const httpRequestWithVars = createMockHttpRequest({
            url: "{{BASE_URL}}/users",
            headers: [
                { name: "Authorization", value: "Bearer {{API_TOKEN}}", enabled: true },
                { name: "X-Environment", value: "{{ENV}}", enabled: true }
            ],
            urlParameters: [
                { name: "key", value: "{{API_KEY}}", enabled: true }
            ]
        });
        
        // Request con variables resueltas
        const resolvedRequest = createMockHttpRequest({
            url: "https://api.prod.com/users",
            headers: [
                { name: "Authorization", value: "Bearer abc123token", enabled: true },
                { name: "X-Environment", value: "production", enabled: true }
            ],
            urlParameters: [
                { name: "key", value: "sk-secretkey123", enabled: true }
            ]
        });
        
        const mockClipboard = { copyText: vi.fn() };
        const mockToast = { show: vi.fn() };
        const mockRender = vi.fn().mockResolvedValue(resolvedRequest);
        const mockCtx = { 
            clipboard: mockClipboard, 
            toast: mockToast,
            httpRequest: { render: mockRender }
        };

        await plugin.httpRequestActions![0].onSelect(mockCtx as any, { httpRequest: httpRequestWithVars });

        // Verificar que se llamó render con los parámetros correctos
        expect(mockRender).toHaveBeenCalledWith({
            httpRequest: httpRequestWithVars,
            purpose: 'preview',
        });

        const generatedCode = mockClipboard.copyText.mock.calls[0][0];
        
        // Verificar que el código contiene valores resueltos, no variables
        expect(generatedCode).toContain('url = "https://api.prod.com/users"');
        expect(generatedCode).toContain('"Authorization": "Bearer abc123token"');
        expect(generatedCode).toContain('"X-Environment": "production"');
        expect(generatedCode).toContain('params = {"key": "sk-secretkey123"}');
        
        // Verificar que NO contiene variables sin resolver
        expect(generatedCode).not.toContain('{{BASE_URL}}');
        expect(generatedCode).not.toContain('{{API_TOKEN}}');
        expect(generatedCode).not.toContain('{{ENV}}');
        expect(generatedCode).not.toContain('{{API_KEY}}');
    });
});
