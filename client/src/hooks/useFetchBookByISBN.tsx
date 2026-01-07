import { useCallback, useRef, useState } from "react";

export type OpenLibraryBook = {
  title?: string;
  authors?: { name: string }[];
  cover?: { small?: string; medium?: string; large?: string };
  [key: string]: unknown;
};

export const fetchBookByISBN = async (
  isbn: string
): Promise<OpenLibraryBook> => {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&jscmd=data&format=json`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch book ${res.status}`);
    const data = await res.json();

    const bookKey = `ISBN:${isbn}`;
    if (!data[bookKey]) throw new Error(`No book found for ISBN ${isbn}`);

    return { ...data[bookKey], isbn: isbn } as OpenLibraryBook;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const useFetchBookByISBN = () => {
  const [book, setBook] = useState<OpenLibraryBook | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const requestIdRef = useRef(0);

  const fetchByISBN = useCallback(async (isbn: string) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const data = await fetchBookByISBN(isbn);
      if (requestId === requestIdRef.current) {
        setBook(data);
      }
      return data;
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setBook(null);
        setError(err as Error);
      }
      throw err;
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  return { book, isLoading, error, fetchByISBN };
};
