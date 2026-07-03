"use client";

import Sidebar from "@/components/shared/Sidebar";
import AuthProvider from "@/components/shared/AuthProvider";
import { useEffect } from "react";

export default function LearningLayout({ children }) {
  useEffect(() => {
    // Ping activity API to track streak
    fetch("/api/learning/activity", { method: "POST" })
      .catch((err) => console.error("Failed to track learning activity:", err));
  }, []);

  return (
    <AuthProvider>
      <div className="snap-layout">
        <Sidebar />
        {children}
      </div>
    </AuthProvider>
  );
}
