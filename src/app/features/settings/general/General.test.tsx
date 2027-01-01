import { fireEvent, render, screen, within } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { expect, it, vi } from 'vitest';
import { ScreenSize, ScreenSizeProvider } from '$hooks/useScreenSize';
import { settingsAtom } from '$state/settings';
import { General } from './General';

vi.mock('./CallSoundSettings', () => ({ CallSoundSettings: () => null }));

it('keeps the YouTube search target and preference when client-side embeds are off', () => {
  const store = createStore();
  store.set(settingsAtom, {
    ...store.get(settingsAtom),
    clientUrlPreview: false,
    clientPreviewYoutube: false,
  });
  render(
    <Provider store={store}>
      <ScreenSizeProvider value={ScreenSize.Desktop}>
        <General requestClose={vi.fn<() => void>()} />
      </ScreenSizeProvider>
    </Provider>
  );

  const target = document.querySelector<HTMLElement>('[data-settings-focus="embed-youtube-links"]');
  expect(target).toHaveAttribute('id', 'embed-youtube-links');
  if (!target) throw new Error('Missing YouTube settings search target');
  const row = within(target);
  const hint = 'Enable Client-side Embeds to use this setting.';
  const youtube = row.getByRole('switch');
  const parent = screen.getByLabelText('client-side-embeds');
  expect(row.getByText('Embed YouTube Links')).toBeVisible();
  expect(row.getByText(hint)).toBeVisible();
  expect(youtube).toBeDisabled();
  expect(youtube).not.toBeChecked();

  fireEvent.click(parent);
  expect(row.queryByText(hint)).toBeNull();
  expect(youtube).toBeEnabled();
  fireEvent.click(youtube);
  expect(store.get(settingsAtom).clientPreviewYoutube).toBe(true);

  fireEvent.click(parent);
  expect(youtube).toBeDisabled();
  fireEvent.click(parent);
  expect(youtube).toBeEnabled();
  expect(youtube).toBeChecked();
  expect(store.get(settingsAtom).clientPreviewYoutube).toBe(true);
});
