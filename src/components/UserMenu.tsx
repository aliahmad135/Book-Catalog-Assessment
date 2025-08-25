"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function UserMenu() {
  const { data } = useSession();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  if (!data?.user) {
    return (
      <Link href="/auth/signin" className="text-sm underline">
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>{data.user.email ?? data.user.name ?? "User"}</span>
      <Link href="/auth/signout" className="underline">
        Sign out
      </Link>
    </div>
  );
}
