import { useEffect, useRef, useState } from "react";
import { useScanBook } from "./hooks/useScanBook";
import {
  useFetchBookByISBN,
  type OpenLibraryBook,
} from "./hooks/useFetchBookByISBN";

export const Library: React.FunctionComponent = () => {
  const { isbn, videoRef, startScan, stopCamera } = useScanBook();
  const { book, fetchByISBN } = useFetchBookByISBN();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isbnList, setIsbnList] = useState<string[]>([]);
  const [books, setBooks] = useState<(OpenLibraryBook | null)[]>([]);

  const handleStartScan = () => {
    setIsDialogOpen(true);
    const didStart = startScan();
    if (!didStart) {
      setIsDialogOpen(false);
    }
  };

  const handleDialogClose = () => {
    stopCamera();
    setIsDialogOpen(false);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isDialogOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isDialogOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isbn) {
      fetchByISBN(isbn);
      if (dialog?.open) {
        dialog?.close();
      }
    }
  }, [isbn]);

  useEffect(() => {
    if (book) {
      setBooks((prev) => [...prev, book]);
    }
  }, [book]);

  return (
    <div>
      <button onClick={handleStartScan}>Scan ISBN</button>
      {books.map((book) => (
        <div>
          <div>{book?.title}</div>
        </div>
      ))}
      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onCancel={handleDialogClose}
      >
        <div className="camera">
          <video ref={videoRef} id="video">
            Video stream not available.
          </video>
        </div>
        <button onClick={() => dialogRef.current?.close()}>Stop Camera</button>
      </dialog>
    </div>
  );
};
