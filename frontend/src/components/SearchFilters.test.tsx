import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchFilters } from './SearchFilters';

describe('SearchFilters', () => {
  it('blocks an inverted price range with a clear message', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchFilters onSearch={onSearch} onReset={vi.fn()} />);

    await user.type(screen.getByLabelText('Min price ($)'), '100');
    await user.type(screen.getByLabelText('Max price ($)'), '50');
    await user.click(screen.getByRole('button', { name: 'Search events' }));

    expect(
      screen.getByText('Minimum price cannot be higher than maximum price.'),
    ).toBeInTheDocument();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('passes trimmed filters to the search callback', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<SearchFilters onSearch={onSearch} onReset={vi.fn()} />);

    await user.type(screen.getByLabelText('Event name'), '  City  ');
    await user.selectOptions(screen.getByLabelText('Category'), 'concert');
    await user.type(screen.getByLabelText('Min price ($)'), '20');
    await user.type(screen.getByLabelText('Max price ($)'), '60');
    await user.click(screen.getByRole('button', { name: 'Search events' }));

    expect(onSearch).toHaveBeenCalledWith({
      name: 'City',
      venue: undefined,
      category: 'concert',
      from: undefined,
      to: undefined,
      minPrice: 20,
      maxPrice: 60,
    });
  });
});
