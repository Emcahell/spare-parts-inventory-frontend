"use client";

import { useState, useRef } from "react";
import { z } from "zod";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Pencil, Upload, ChevronLeft } from "lucide-react";

export default function ProfilePage() {
  const [name, setName] = useState("Admin");
  const [email, setEmail] = useState("admin@example.com");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [imageUrl, setImageUrl] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        return window.localStorage.getItem("profileImage") || "";
      } catch (error) {
        console.error("Error al obtener la imagen del localStorage", error);
        return "";
      }
    }
    return "";
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [errors, setErrors] = useState<{
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    password?: string | null;
  }>({});

  const ProfileSchema = z.object({
    name: z.string().min(1, "El nombre es requerido"),
    email: z
      .string()
      .min(1, "El correo es requerido")
      .email("Correo electrónico inválido"),
    phone: z
      .string()
      .min(1, "El número de teléfono es requerido")
      .regex(/^\d+$/, "El número de teléfono debe contener solo números"),
    password: z.string().min(1, "La contraseña es requerida"),
  });

  const saveImageSimulated = (dataUrl: string) => {
    try {
      localStorage.setItem("profileImage", dataUrl);
      try {
        window.dispatchEvent(
          new CustomEvent("profileImageChanged", { detail: dataUrl })
        );
      } catch {
        // ignore
      }
    } catch (e) {
      console.error("No se pudo guardar la imagen", e);
    }
  };

  const removeImageSimulated = () => {
    try {
      localStorage.removeItem("profileImage");
      try {
        window.dispatchEvent(
          new CustomEvent("profileImageChanged", { detail: null })
        );
      } catch {
        // ignore
      }
    } catch (e) {
      console.error("No se pudo remover la imagen", e);
    }
  };

  const handleSave = () => {
    const result = ProfileSchema.safeParse({ name, email, phone, password });
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof typeof fieldErrors;
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    console.log("Datos válidos, guardando cambios...", { name, email, phone });
  };

  const handleCancel = () => {
    // Lógica para cancelar
    console.log("Cancelando...");
  };

  return (
    <div className="px-8 py-6 bg-fondo max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-start">
          <Link
            href="/"
            className="inline-flex items-center p-2 text-primary-blue rounded-md hover:bg-primary-blue/10 mb-6"
          >
            <ChevronLeft className="w-6 h-6" /> Volver al Inventario
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-titulos mb-2">Editar Perfil</h1>
        <p className="text-subtitulos">
          Actualiza tu información personal y de cuenta.
        </p>
      </div>

      {/* Profile Card */}
      <Card className="max-w-4xl">
        <CardContent className="pt-6">
          {/* Avatar Section */}
          <div className="flex items-start gap-6 mb-8">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={imageUrl || undefined} alt={name} />
                <AvatarFallback className="bg-primary-blue text-white text-2xl">
                  {name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button
                onClick={() => fileInputRef.current?.click()}
                title={imageUrl ? "Reemplazar foto" : "Añadir foto"}
                className="absolute bottom-0 border border-border-custom right-0 bg-primary-blue text-white rounded-full p-2 shadow-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const result = reader.result as string;
                    setImageUrl(result);
                    saveImageSimulated(result);
                  };
                  reader.readAsDataURL(file);
                  e.currentTarget.value = "";
                }}
              />
            </div>

            <div className="flex-1">
              <h2 className="text-xl font-semibold text-titulos mb-1">
                {name}
              </h2>
              <p className="text-subtitulos mb-4">{email}</p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="bg-fondo text-subtitulos hover:text-titulos hover:bg-accent cursor-pointer"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mr-1 h-4 w-4" />
                  Subir foto
                </Button>
                <Button
                  variant="outline"
                  className="bg-fondo-cards hover:bg-fondo text-red-500 hover:text-red-600 cursor-pointer"
                  size="sm"
                  onClick={() => {
                    setImageUrl("");
                    removeImageSimulated();
                  }}
                  disabled={!imageUrl}
                >
                  Eliminar
                </Button>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-6">
            {/* Nombre */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-subtitulos mb-2"
              >
                Nombre
              </label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white"
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Correo electrónico */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-subtitulos mb-2"
              >
                Correo electrónico
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white"
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email}</p>
              )}
            </div>

            {/* Número de teléfono */}
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-subtitulos mb-2"
              >
                Número de teléfono
              </label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ingresa tu número"
                className="bg-white"
              />
              {errors.phone && (
                <p className="text-sm text-red-600 mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Contraseña */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-subtitulos mb-2"
              >
                Contraseña
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa nueva contraseña"
                className="bg-white"
              />
              {errors.password && (
                <p className="text-sm text-red-600 mt-1">{errors.password}</p>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-8">
            <Button
              variant="outline"
              onClick={handleCancel}
              className="bg-fondo-cards hover:bg-fondo cursor-pointer"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              className="bg-primary-blue hover:bg-primary-blue/80 text-white cursor-pointer"
            >
              Guardar Cambios
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
