"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Spinner } from "@/components/ui/spinner";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.replace("/login");
      } else {
        switch (user.role) {
          case "patient":
            router.replace("/patient");
            break;
          case "doctor":
            router.replace("/doctor");
            break;
          case "admin":
            router.replace("/admin");
            break;
          default:
            router.replace("/login");
        }
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Spinner className="h-12 w-12 mx-auto text-primary" />
        <p className="mt-4 text-muted-foreground">جاري التحميل...</p>
      </div>
    </div>
  );
}
