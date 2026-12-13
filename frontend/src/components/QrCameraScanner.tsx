import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import type { IScannerControls } from '@zxing/browser';

export function QrCameraScanner({
  onScan,
  disabled = false,
}: {
  onScan: (reference: string) => void;
  disabled?: boolean;
}) {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const video = useRef<HTMLVideoElement>(null);
  const controls = useRef<IScannerControls | null>(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  useEffect(() => {
    if (disabled) setScanning(false);
  }, [disabled]);

  useEffect(() => {
    if (!scanning || !video.current) return;
    let stopped = false;
    let found = false;
    void (async () => {
      try {
        const { BrowserQRCodeReader } = await import('@zxing/browser');
        if (stopped || !video.current) return;
        const reader = new BrowserQRCodeReader();
        const active = await reader.decodeFromVideoDevice(
          undefined,
          video.current,
          (result, _scanError, activeControls) => {
            if (!result || found || stopped) return;
            found = true;
            activeControls.stop();
            setScanning(false);
            onScanRef.current(result.getText());
          },
        );
        if (stopped) active.stop();
        else controls.current = active;
      } catch {
        if (!stopped) {
          setError('Camera could not start. Allow camera access or enter the reference manually.');
          setScanning(false);
        }
      }
    })();
    return () => {
      stopped = true;
      controls.current?.stop();
      controls.current = null;
    };
  }, [scanning]);

  return (
    <div className="qr-camera">
      <button
        className="button"
        type="button"
        disabled={disabled}
        onClick={() => {
          setError('');
          setScanning((active) => !active);
        }}
      >
        {scanning ? <CameraOff size={16} /> : <Camera size={16} />}
        {scanning ? 'Stop camera' : 'Scan QR with camera'}
      </button>
      {scanning && (
        <video ref={video} autoPlay muted playsInline aria-label="Camera preview for QR scanning" />
      )}
      {error && (
        <p role="alert" className="error-box">
          {error}
        </p>
      )}
    </div>
  );
}
