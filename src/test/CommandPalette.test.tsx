import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useAppStore } from '@/features/workspace/useAppStore';

function renderPalette() {
  return render(
    <MemoryRouter>
      <CommandPalette />
    </MemoryRouter>
  );
}

function openPalette() {
  act(() => {
    useAppStore.getState().setCommandPaletteOpen(true);
  });
}

beforeEach(() => {
  useAppStore.setState({
    theme: 'light',
    scope: 'Open',
    density: 'comfortable',
    sidebarOpen: true,
    commandPaletteOpen: false,
  });
  document.documentElement.classList.remove('dark');
  localStorage.clear();
});

afterEach(() => {
  document.documentElement.classList.remove('dark');
});

describe('CommandPalette', () => {
  it('announces the result count and filters commands by query', async () => {
    renderPalette();
    openPalette();

    const input = await screen.findByLabelText('Filter commands');
    expect(screen.getByRole('status')).toHaveTextContent('11 commands available');

    fireEvent.change(input, { target: { value: 'scope' } });
    expect(screen.getByRole('status')).toHaveTextContent('3 commands available');
    expect(
      screen.getByRole('button', { name: /set evidence scope: focused/i })
    ).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'theme' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 command available');
    expect(screen.getAllByRole('button', { name: /switch to .* theme/i })).toHaveLength(1);

    fireEvent.change(input, { target: { value: 'zzz' } });
    expect(screen.getByRole('status')).toHaveTextContent('0 commands available');
    expect(screen.getByText(/no matching commands/i)).toBeInTheDocument();
  });

  it('moves focus through the command list with arrow, home and end keys', async () => {
    renderPalette();
    openPalette();

    const input = await screen.findByLabelText('Filter commands');
    const home = screen.getByRole('button', { name: /go to home/i });
    const search = screen.getByRole('button', { name: /go to literature search/i });
    const theme = screen.getByRole('button', { name: /switch to dark theme/i });

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(home).toHaveFocus();

    fireEvent.keyDown(home, { key: 'ArrowDown' });
    expect(search).toHaveFocus();

    fireEvent.keyDown(search, { key: 'ArrowUp' });
    expect(home).toHaveFocus();

    fireEvent.keyDown(home, { key: 'ArrowUp' });
    expect(theme).toHaveFocus();

    fireEvent.keyDown(theme, { key: 'Home' });
    expect(home).toHaveFocus();

    fireEvent.keyDown(home, { key: 'End' });
    expect(theme).toHaveFocus();
  });

  it('runs the selected command and closes the palette', async () => {
    renderPalette();
    openPalette();

    const toggle = await screen.findByRole('button', { name: /switch to dark theme/i });
    fireEvent.click(toggle);

    expect(document.documentElement).toHaveClass('dark');
    expect(useAppStore.getState().theme).toBe('dark');
    expect(useAppStore.getState().commandPaletteOpen).toBe(false);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('closes on Escape and clears the query for the next open', async () => {
    renderPalette();
    openPalette();

    const input = await screen.findByLabelText('Filter commands');
    fireEvent.change(input, { target: { value: 'theme' } });

    fireEvent.keyDown(input, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    openPalette();
    expect(await screen.findByLabelText('Filter commands')).toHaveValue('');
  });
});
