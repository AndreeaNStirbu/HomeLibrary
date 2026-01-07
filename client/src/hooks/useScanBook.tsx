import { BrowserMultiFormatReader } from "@zxing/library";
import { useCallback, useEffect, useRef, useState } from "react";

export const useScanBook = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isbn, setIsbn] = useState<string>("");
  const codeReader = useRef<BrowserMultiFormatReader>(
    new BrowserMultiFormatReader()
  );

  const stopCamera = useCallback(() => {
    codeReader.current.reset();
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  const startScan = useCallback(() => {
    if (!("BarcodeDetector" in window)) {
      alert("Barcode Detection API is not supported in this browser.");
      return false;
    }

    if (!videoRef.current) {
      return false;
    }

    codeReader.current.decodeFromVideoDevice(
      null,
      videoRef.current,
      (result, error) => {
        if (result) {
          setIsbn(result.getText());
          codeReader.current.reset();
        }
      }
    );

    return true;
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return { isbn, videoRef, startScan, stopCamera };
};
