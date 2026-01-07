import type { OpenLibraryBook } from "../OpenLibrary";
import "../styles/BookCard.css";

interface BookCardProps {
  book: OpenLibraryBook;
}

export const BookCard = ({ book }: BookCardProps) => {
  return (
    <div className="card">
      <img
        alt="Book Cover"
        src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`}
      ></img>
      <div className="card-content">
        <h4>
          <b>{book.title}</b>
        </h4>
        <p>{book.authors?.map((author) => author.name).join(", ")}</p>
      </div>
    </div>
  );
};
