export type OpenLibraryBook = {
  isbn: string;
  url: string;
  key: string;
  title: string;
  authors?: { url: string; name: string }[];
  publish_date?: string;
  number_of_pages?: number;
  publishers?: { name: string }[];
  cover?: { small?: string; medium?: string; large?: string };
};

export async function fetchBookByISBN(isbn: string) {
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
}
