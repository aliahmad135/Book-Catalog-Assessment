"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export default function DeleteButton({
  id,
  onDelete,
}: {
  id: string;
  onDelete?: () => void;
}) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function handleDelete() {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/books/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        setIsDeleting(false);
        setShowConfirm(false);
        if (onDelete) {
          onDelete();
        } else {
          router.refresh();
        }
      } else {
        console.error("Failed to delete book");
        setIsDeleting(false);
        setShowConfirm(false);
      }
    } catch (error) {
      console.error("Error deleting book:", error);
      setIsDeleting(false);
      setShowConfirm(false);
    }
  }

  function handleCancel() {
    setShowConfirm(false);
  }

  if (showConfirm) {
    return (
      <div className="flex items-center space-x-2">
        <button
          onClick={handleCancel}
          disabled={isDeleting}
          className="text-xs px-2 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-60 flex items-center"
        >
          {isDeleting ? (
            <>
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 className="h-3 w-3 mr-1" />
              Confirm
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="inline-flex items-center text-sm text-gray-400 hover:text-red-600 transition-colors disabled:opacity-60"
      title="Delete book"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
