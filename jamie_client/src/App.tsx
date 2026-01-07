import { useEffect, useRef, useState } from "react";
import {
  BrowserMultiFormatReader,
  type IScannerControls,
} from "@zxing/browser";
import { fetchBookByISBN, type OpenLibraryBook } from "./OpenLibrary.ts";
import { BookCard } from "./components/BookCard.tsx";

const SCAN_COOLDOWN_MS = 0;

const App: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [scannedCodes, setScannedCodes] = useState<string[]>([]);
  const scannedCodesRef = useRef<Set<string>>(new Set());
  const lastScanTimeRef = useRef<number>(0);

  const [scannedBooks, setScannedBooks] = useState<
    Record<string, OpenLibraryBook>
  >({});

  useEffect(() => {
    scannedCodes.forEach((code) => {
      if (scannedBooks[code]) return;
      fetchBookByISBN(code).then((book) => {
        setScannedBooks((prevBooks) => ({ ...prevBooks, [code]: book }));
      });
    });
    console.log(scannedBooks);
  }, [scannedCodes]);

  useEffect(() => {
    const startScanner = async (): Promise<void> => {
      const codeReader = new BrowserMultiFormatReader();

      try {
        controlsRef.current = await codeReader.decodeFromVideoDevice(
          undefined,
          videoRef.current!,
          (result, _error) => {
            if (!result) return;

            const text: string = result.getText();
            const isDuplicate = scannedCodesRef.current.has(text);
            if (isDuplicate) return;

            const now = Date.now();
            if (now - lastScanTimeRef.current < SCAN_COOLDOWN_MS) return;

            scannedCodesRef.current.add(text);
            lastScanTimeRef.current = now;
            setScannedCodes((prevCodes) => [...prevCodes, text]);
          }
        );
      } catch (err) {
        console.error("Camera error:", err);
      }
    };

    startScanner();

    return () => {
      controlsRef.current?.stop();
    };
  }, []);

  return (
    <div style={styles.container}>
      <h1>ISBN Scanner</h1>
      <video ref={videoRef} style={styles.video} />
      <p>Point your camera at a book barcode</p>
      {scannedCodes.length > 0 && (
        <div>
          <p>
            <b>Scanned Codes: </b>
            {scannedCodes.join(", ")}
          </p>
        </div>
      )}
      {Object.keys(scannedBooks).length > 0 && (
        <div>
          {Object.keys(scannedBooks).map((key) => {
            const book = scannedBooks[key];
            return <BookCard key={key} book={book}></BookCard>;
          })}
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "1rem",
  },
  video: {
    width: "100%",
    maxWidth: "400px",
    borderRadius: "12px",
    border: "2px solid #ccc",
  },
};

export default App;
