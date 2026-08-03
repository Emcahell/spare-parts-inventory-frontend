import { NextRequest, NextResponse } from "next/server";
import { apiConfig } from "@/lib/api/config";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!image || !(image instanceof File)) {
      return NextResponse.json(
        { error: "No se proporcionó una imagen válida" },
        { status: 400 }
      );
    }

    // Crear FormData para enviar al backend
    const backendFormData = new FormData();
    backendFormData.append("file", image);

    const baseUrl = apiConfig.baseUrl.replace(/\/+$/, "");
    const url = `${baseUrl}/api/products/upload-image`;
    console.log("[API] POST", url);

    const response = await fetch(url, {
      method: "POST",
      body: backendFormData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      console.error("[API Upload Error]", response.status, errorData);
      return NextResponse.json(
        { error: "Error al subir la imagen", details: errorData },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log("[API Upload] Respuesta:", data);

    return NextResponse.json(data);
  } catch (error) {
    console.error("[API Upload] Error:", error);
    return NextResponse.json(
      { error: "Error al subir la imagen" },
      { status: 500 }
    );
  }
}
