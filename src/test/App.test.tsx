import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { NotReported } from '@/components/common/NotReported';
import { server } from '@/mocks/server';
import { getApiBaseUrl } from '@/services/api/client';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  window.history.pushState({}, '', '/');
});

afterAll(() => {
  server.close();
});

describe('CIP Frontend Shell', () => {
  it('renders home page with navigation links, scope, and density controls', async () => {
    server.use(http.get(`${getApiBaseUrl()}/api/v1/health`, () => HttpResponse.error()));

    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Clinical Intelligence Platform/i })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Literature Search/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /AI Assistant/i }).length).toBeGreaterThan(0);

    const compactBtn = screen.getByRole('button', { name: 'Compact' });
    fireEvent.click(compactBtn);
    expect(document.documentElement.dataset.density).toBe('compact');
    expect(compactBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens the command palette via button and navigates to About', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /open command palette/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Go to About & Guardrails/i }));
    expect(
      await screen.findByRole('heading', { name: /About & Clinical Safety Guardrails/i })
    ).toBeInTheDocument();
  });

  it('opens publication detail drawer and renders Not reported for missing fields', async () => {
    window.history.pushState({}, '', '/search');
    render(<App />);

    const secondCard = await screen.findByText(/Real-World Enrollment Feasibility/i);
    fireEvent.click(secondCard);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Not reported').length).toBeGreaterThan(0);
    expect(screen.getByText(/Provenance Inspector/i)).toBeInTheDocument();
  });

  it('renders 404 fallback page for unknown routes', () => {
    window.history.pushState({}, '', '/non-existent-route');
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /This workspace route does not exist yet/i })
    ).toBeInTheDocument();
  });

  it('renders NotReported fallback for empty or null values', () => {
    const { rerender } = render(<NotReported value={null} />);
    expect(screen.getByText('Not reported')).toBeInTheDocument();

    rerender(<NotReported value="10.1000/xyz" />);
    expect(screen.getByText('10.1000/xyz')).toBeInTheDocument();
  });
});
