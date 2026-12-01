import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { NotReported } from '@/components/common/NotReported';

describe('CIP Frontend Shell', () => {
  it('renders home page with navigation links', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Clinical Intelligence Platform/i })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Literature Search/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /AI Assistant/i }).length).toBeGreaterThan(0);
  });

  it('opens publication detail drawer and renders Not reported for missing fields', () => {
    window.history.pushState({}, '', '/search');
    render(<App />);

    const secondCard = screen.getByText(/Real-World Enrollment Feasibility/i);
    fireEvent.click(secondCard);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getAllByText('Not reported').length).toBeGreaterThan(0);
  });

  it('renders NotReported fallback for empty or null values', () => {
    const { rerender } = render(<NotReported value={null} />);
    expect(screen.getByText('Not reported')).toBeInTheDocument();

    rerender(<NotReported value="10.1000/xyz" />);
    expect(screen.getByText('10.1000/xyz')).toBeInTheDocument();
  });
});
