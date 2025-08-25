"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DeleteButton from "@/components/DeleteButton";
import { BookOpen, Plus, LogOut } from "lucide-react";

function getGenreColor(genre: string): string {
  const colors: { [key: string]: string } = {
    fiction: "bg-purple-100 text-purple-800",
    "science fiction": "bg-blue-100 text-blue-800",
    fantasy: "bg-pink-100 text-pink-800",
    mystery: "bg-gray-100 text-gray-800",
    romance: "bg-red-100 text-red-800",
    thriller: "bg-orange-100 text-orange-800",
    biography: "bg-green-100 text-green-800",
    history: "bg-yellow-100 text-yellow-800",
    education: "bg-indigo-100 text-indigo-800",
    business: "bg-teal-100 text-teal-800",
  };

  const normalizedGenre = genre.toLowerCase().trim();
  return colors[normalizedGenre] || "bg-slate-100 text-slate-800";
}

type Book = {
  id: string;
  title: string;
  author: string;
  genre: string;
  createdAt: string;
  createdBy: {
    name: string | null;
    email: string | null;
  } | null;
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;

    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }

    async function fetchBooks(retryCount = 0) {
      try {
        const response = await fetch("/api/books", {
          headers: {
            "Cache-Control": "no-cache",
          },
        });

        if (response.ok) {
          const data = await response.json();
          setBooks(data);
        } else if (response.status === 401) {
          const sessionResponse = await fetch("/api/auth/session");
          if (!sessionResponse.ok) {
            router.push("/auth/signin");
          } else if (retryCount < 2) {
            setTimeout(() => fetchBooks(retryCount + 1), 1000);
            return;
          } else {
            router.push("/auth/signin");
          }
        } else if (response.status === 500 && retryCount < 2) {
          setTimeout(() => fetchBooks(retryCount + 1), 2000);
          return;
        }
      } catch (error) {
        console.error("Failed to fetch books:", error);
        if (retryCount < 2) {
          setTimeout(() => fetchBooks(retryCount + 1), 2000);
          return;
        }
      } finally {
        if (retryCount === 0) setLoading(false);
      }
    }

    fetchBooks();
  }, [session, status, router]);

  const refreshBooks = async (retryCount = 0) => {
    try {
      const response = await fetch("/api/books", {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setBooks(data);
      } else if (response.status === 401) {
        router.push("/auth/signin");
      } else if (response.status === 500 && retryCount < 2) {
        setTimeout(() => refreshBooks(retryCount + 1), 2000);
        return;
      }
    } catch (error) {
      console.error("Failed to refresh books:", error);
      if (retryCount < 2) {
        setTimeout(() => refreshBooks(retryCount + 1), 2000);
      }
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="mx-auto h-12 w-12 text-blue-600 animate-pulse mb-4" />
          <p className="text-gray-600">Loading your library...</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-50 backdrop-blur-sm bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">
                <span className="hidden sm:inline">Book Catalog</span>
                <span className="sm:hidden">Books</span>
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/add"
                className="hidden sm:inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Book
              </Link>

              <Link
                href="/add"
                className="sm:hidden inline-flex items-center p-2 border border-transparent rounded-lg text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <Plus className="h-5 w-5" />
              </Link>

              <div className="flex items-center space-x-3">
                <div className="hidden md:flex items-center space-x-3 bg-gray-50 rounded-lg px-3 py-2">
                  <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                    <span className="text-white text-sm font-semibold">
                      {(session.user.name || session.user.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-900">
                      {session.user.name ||
                        session.user.email?.split("@")[0] ||
                        "User"}
                    </span>
                    {session.user.name && session.user.email && (
                      <span className="text-xs text-gray-500">
                        {session.user.email}
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:hidden flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
                  <span className="text-white text-sm font-semibold">
                    {(session.user.name || session.user.email || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>

                <Link
                  href="/auth/signout"
                  className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
                >
                  <LogOut className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Your Library
          </h2>
          <p className="text-gray-600">Manage your personal book collection</p>
        </div>

        {books.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No books yet
            </h3>
            <p className="text-gray-600 mb-6">
              Get started by adding your first book to the collection.
            </p>
            <Link
              href="/add"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Your First Book
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => (
              <div
                key={book.id}
                className="group bg-white rounded-xl shadow-md border border-gray-100 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg mr-3 flex-shrink-0">
                        <BookOpen className="h-5 w-5 text-white" />
                      </div>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getGenreColor(
                          book.genre
                        )}`}
                      >
                        {book.genre}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                      {book.title}
                    </h3>
                    <p className="text-gray-600 mb-3 text-sm">
                      by{" "}
                      <span className="font-medium text-gray-800">
                        {book.author}
                      </span>
                    </p>
                  </div>
                  <div className="ml-2 flex-shrink-0">
                    <DeleteButton id={book.id} onDelete={refreshBooks} />
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span>Added</span>
                    </div>
                    <span className="font-medium">
                      {new Date(book.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">
                        {(book.createdBy?.name || book.createdBy?.email || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500 truncate">
                      {book.createdBy?.name ||
                        book.createdBy?.email?.split("@")[0] ||
                        "Unknown"}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
