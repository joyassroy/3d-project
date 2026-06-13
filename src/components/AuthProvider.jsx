// File: components/AuthProvider.jsx
"use client";

import { SessionProvider } from "next-auth/react";

// This component wraps the application to provide session data to all client components
export const AuthProvider = ({ children }) => {
  return <SessionProvider>{children}</SessionProvider>;
};