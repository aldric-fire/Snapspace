'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'idle' | 'requesting' | 'ready' | 'denied' | 'unavailable' | 'error';

export interface CameraDevice {
  deviceId: string;
  label: string;
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirrored, setMirrored] = useState<boolean>(true);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const cams = all
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setDevices(cams);
    } catch {
      // Ignore enumeration errors
    }
  }, []);

  const startCamera = useCallback(
    async (opts?: { deviceId?: string; facing?: 'user' | 'environment' }) => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable');
        setErrorMessage('Camera API is not supported in this browser or requires HTTPS / localhost.');
        return;
      }

      stopCamera();
      setStatus('requesting');
      setErrorMessage(null);

      const desiredFacing = opts?.facing ?? facingMode;
      const videoConstraints: MediaTrackConstraints = opts?.deviceId
        ? {
            deviceId: { exact: opts.deviceId },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          }
        : {
            facingMode: { ideal: desiredFacing },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });
        streamRef.current = stream;

        const track = stream.getVideoTracks()[0];
        const settings = track?.getSettings?.();
        if (settings?.deviceId) {
          setActiveDeviceId(settings.deviceId);
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        setStatus('ready');
        await refreshDevices();
      } catch (err: unknown) {
        const name = err instanceof DOMException ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setStatus('denied');
          setErrorMessage('Camera access was denied. Enable camera permissions in your browser settings or upload photos instead.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setStatus('unavailable');
          setErrorMessage('No camera detected on this device. You can still upload photos or use Studio Demo Shots.');
        } else {
          setStatus('error');
          setErrorMessage('Could not start the camera. Make sure no other app is using it, or upload photos directly.');
        }
      }
    },
    [facingMode, refreshDevices, stopCamera]
  );

  const switchCamera = useCallback(
    async (deviceId?: string) => {
      if (deviceId) {
        setActiveDeviceId(deviceId);
        await startCamera({ deviceId });
        return;
      }
      if (devices.length > 1 && activeDeviceId) {
        const idx = devices.findIndex((d) => d.deviceId === activeDeviceId);
        const next = devices[(idx + 1) % devices.length];
        setActiveDeviceId(next.deviceId);
        await startCamera({ deviceId: next.deviceId });
      } else {
        const nextFacing = facingMode === 'user' ? 'environment' : 'user';
        setFacingMode(nextFacing);
        setMirrored(nextFacing === 'user');
        await startCamera({ facing: nextFacing });
      }
    },
    [activeDeviceId, devices, facingMode, startCamera]
  );

  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (mirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.94);
  }, [mirrored]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    status,
    errorMessage,
    devices,
    activeDeviceId,
    facingMode,
    mirrored,
    setMirrored,
    startCamera,
    stopCamera,
    switchCamera,
    captureFrame,
  };
}
