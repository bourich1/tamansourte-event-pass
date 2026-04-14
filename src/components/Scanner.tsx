import React, { useEffect, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Result } from '@zxing/library';

interface ScannerProps {
  onScan: (decodedText: string) => void;
  onError?: (error: string) => void;
}

export function Scanner({ onScan, onError }: ScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReader = useRef(new BrowserMultiFormatReader());
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const startScanner = async () => {
      if (!videoRef.current) return;
      try {
        const videoInputDevices = await BrowserMultiFormatReader.listVideoInputDevices();
        if (videoInputDevices.length === 0) {
          if (onError) onError("No camera found");
          return;
        }
        
        // Try to find a back camera, otherwise use the first available
        let selectedDeviceId = videoInputDevices[0].deviceId;
        for (const device of videoInputDevices) {
          if (device.label.toLowerCase().includes('back') || device.label.toLowerCase().includes('environment')) {
            selectedDeviceId = device.deviceId;
            break;
          }
        }

        controlsRef.current = await codeReader.current.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current,
          (result: Result | undefined, error: any, controls: any) => {
            if (result) {
              onScan(result.getText());
            }
            if (error && error.name !== 'NotFoundException') {
              // Ignore NotFoundException as it just means no QR code is currently in view
              console.error(error);
            }
          }
        );
      } catch (err: any) {
        if (onError) onError(err.message || "Failed to start scanner");
        console.error("Scanner error:", err);
      }
    };

    startScanner();

    return () => {
      if (controlsRef.current) {
        controlsRef.current.stop();
      }
    };
  }, [onScan, onError]);

  return (
    <div className="w-full max-w-sm mx-auto overflow-hidden rounded-xl border border-slate-200 bg-black min-h-[300px] relative">
      <video ref={videoRef} className="w-full h-full object-cover absolute inset-0" />
    </div>
  );
}

