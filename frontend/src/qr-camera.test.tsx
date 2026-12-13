import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { QrCameraScanner } from './components/QrCameraScanner';

const { decode, stop } = vi.hoisted(() => ({ decode: vi.fn(), stop: vi.fn() }));
vi.mock('@zxing/browser', () => ({
  BrowserQRCodeReader: vi.fn().mockImplementation(() => ({ decodeFromVideoDevice: decode })),
}));

beforeEach(() => {
  decode.mockReset();
  stop.mockReset();
});

it('opens the camera on request and sends the scanned reference once', async () => {
  const onScan = vi.fn();
  decode.mockImplementation(async (_device, _video, callback) => {
    callback({ getText: () => 'BOOK-YOUR-SHOW:123' }, undefined, { stop });
    callback({ getText: () => 'BOOK-YOUR-SHOW:123' }, undefined, { stop });
    return { stop };
  });
  render(<QrCameraScanner onScan={onScan} />);
  await userEvent.click(screen.getByRole('button', { name: 'Scan QR with camera' }));
  await waitFor(() => expect(onScan).toHaveBeenCalledWith('BOOK-YOUR-SHOW:123'));
  expect(onScan).toHaveBeenCalledTimes(1);
  expect(stop).toHaveBeenCalled();
  expect(screen.queryByLabelText('Camera preview for QR scanning')).not.toBeInTheDocument();
});

it('keeps manual entry available when camera access fails', async () => {
  decode.mockRejectedValue(new Error('permission denied'));
  render(<QrCameraScanner onScan={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Scan QR with camera' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Camera could not start');
  expect(screen.getByRole('button', { name: 'Scan QR with camera' })).toBeEnabled();
});

it('releases the camera when check-in begins elsewhere', async () => {
  decode.mockResolvedValue({ stop });
  const { rerender } = render(<QrCameraScanner onScan={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Scan QR with camera' }));
  await waitFor(() => expect(decode).toHaveBeenCalled());
  rerender(<QrCameraScanner onScan={vi.fn()} disabled />);
  await waitFor(() => expect(stop).toHaveBeenCalled());
  expect(screen.queryByLabelText('Camera preview for QR scanning')).not.toBeInTheDocument();
});
