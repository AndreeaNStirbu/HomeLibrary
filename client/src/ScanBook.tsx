import { useRef, useState } from "react";
import {
  BrowserMultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  NotFoundException,
} from "@zxing/library";

export const ScanBook: React.FunctionComponent = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isbn, setIsbn] = useState<string | null>(null);
  const [mediaStream, setMediaState] = useState<MediaStream | null>(null);

  const scanISBN = async () => {
    let stopped = false;
    let controls: any;

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13]); // ISBN-13
    hints.set(DecodeHintType.TRY_HARDER, true); // more thorough, slower per attempt
    const reader = new BrowserMultiFormatReader(hints);

    const start = async () => {
      const video = videoRef.current;
      if (!video) return;

      // iOS Safari help
      video.setAttribute("playsinline", "true");
      video.muted = true;

      // Let ZXing request the camera (simpler than manual getUserMedia)
      controls = await reader.decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        video,
        (result, error) => {
          if (stopped) return;

          if (result) {
            const text = result.getText(); // <-- the digits
            setIsbn(text);
            // stop after first successful scan
            controls?.stop();
          } else if (error && !(error instanceof NotFoundException)) {
            // NotFoundException just means "nothing detected in this frame"
            console.error(error);
          }
        }
      );
    };

    start().catch(console.error);
  };

  const stopCamera = () => {
    if (mediaStream) {
      mediaStream.getTracks()[0].stop();
    }
  };

  return (
    <div>
      <div className="camera">
        <video ref={videoRef} id="video">
          Video stream not available.
        </video>
      </div>
      <button onClick={() => scanISBN()}>Scan ISBN</button>
      <button onClick={() => stopCamera()}>Scan ISBN</button>
      <div>ISBN: {isbn ?? "—"}</div>
    </div>
  );
};
