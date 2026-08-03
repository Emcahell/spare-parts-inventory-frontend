"use client";

import React, { useEffect, useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

export default function ProfileAvatar() {

  const [imageUrl, setImageUrl] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      try {
        return window.localStorage.getItem("profileImage");
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    // Escuchar cambios en localStorage desde otras pestañas
    const onStorage = (e: StorageEvent) => {
      if (e.key === "profileImage") {
        setImageUrl(e.newValue);
      }
    };

    // Escuchar cambios en la misma pestaña
    const onProfileImageChanged = (e: Event) => {
      const custom = e as CustomEvent<string | null>;
      setImageUrl(custom.detail || null);
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(
      "profileImageChanged",
      onProfileImageChanged as EventListener
    );

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(
        "profileImageChanged",
        onProfileImageChanged as EventListener
      );
    };
  }, []);

  return (
    <Avatar className="h-10 w-10 bg-primary-blue">
      {imageUrl ? (
        <AvatarImage src={imageUrl} alt="Perfil" />
      ) : (
        <AvatarFallback className="bg-primary-blue text-white">A</AvatarFallback>
      )}
    </Avatar>
  );
}
