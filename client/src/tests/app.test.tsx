import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { App } from '../App';

describe('GameAmalka Frontend', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the gift landing page with Enter the Game button and transitions to PIN entry', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url.includes('/api/auth/settings')) {
          return new Response(
            JSON.stringify({
              recipientName: 'Amálka',
              heading: 'Happy Gift Day, Amálka!',
              introMessage: 'Welcome to your cocoa adventure.',
              themeSettings: {
                ribbonText: 'Special Gift',
                giftNote: 'Tap to open',
                pinPrompt: 'Enter 4-digit PIN',
                worldTitle: 'Cocoa Meadow',
              },
            }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({ authenticated: false }), { status: 200 });
      })
    );

    render(<App />);

    expect(await screen.findByText('Happy Gift Day, Amálka!')).toBeInTheDocument();
    const enterBtn = screen.getByRole('button', { name: /enter the game/i });
    fireEvent.click(enterBtn);

    await waitFor(
      () => {
        expect(screen.getByText('Unlock Your Present')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });
});
