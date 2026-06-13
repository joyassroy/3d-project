// File: app/page.js
import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  // Check if the user is already logged in securely on the server side
  const session = await getServerSession();

  // If a session exists, redirect immediately to the 3D scene
  if (session) {
    redirect("/scene");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-900 px-4 text-white">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-extrabold tracking-tight">
          3D VR <span className="text-red-500">Experience</span>
        </h1>
        <p className="mx-auto max-w-md text-lg text-neutral-400">
          Welcome to the interactive 3D Web Application. Add objects, move them around, and save your custom scene.
        </p>
        
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link
            href="/login"
            className="rounded-lg bg-red-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-red-500"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-neutral-600 px-8 py-3 font-semibold text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </main>
  );
}