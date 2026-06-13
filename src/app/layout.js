// File: app/layout.js
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "3D VR Application",
  description: "A simple 3D VR environment built with Next.js and Three.js",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Wrap the children with AuthProvider for global session management */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}