import { useState } from 'react';
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_UPLOAD_PRESET } from '../config/cloudinary';
import { cloudinaryService } from '../services/cloudinaryService';

/** Límite de Cloudinary para imágenes en el plan gratuito. */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Error de subida con un mensaje listo para mostrar. */
export class UploadError extends Error {}

interface UploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
}

interface UseCloudinaryUploadReturn {
  upload: (file: File) => Promise<UploadResult>;
  isUploading: boolean;
}

/** Valida el archivo; devuelve el mensaje para el usuario o null si es válido. */
function validateImageFile(file: File): string | null {
  if (!file.type.startsWith('image/')) return 'Elegí un archivo de imagen.';
  if (file.size > MAX_IMAGE_BYTES) return 'Esa imagen pesa más de 10 MB. Probá con una más liviana.';
  return null;
}

/** Sube a Cloudinary; si falla, lanza un UploadError. */
export function useCloudinaryUpload(): UseCloudinaryUploadReturn {
  const [isUploading, setIsUploading] = useState(false);

  const upload = async (file: File): Promise<UploadResult> => {
    const validationError = validateImageFile(file);
    if (validationError) throw new UploadError(validationError);

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      let response: Response;
      try {
        response = await fetch(CLOUDINARY_UPLOAD_URL, { method: 'POST', body: formData });
      } catch {
        throw new UploadError('No pudimos subir la imagen. Revisá tu conexión e intentá de nuevo.');
      }

      if (!response.ok) {
        throw new UploadError('No pudimos subir la imagen, intentá de nuevo.');
      }

      const data = await response.json();

      try {
        await cloudinaryService.registerPendingImage(data.secure_url);
      } catch {
        console.error('No se pudo registrar la imagen pendiente en la API');
      }

      return {
        secure_url: data.secure_url,
        public_id: data.public_id,
        width: data.width,
        height: data.height,
      };
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading };
}

/** Mensaje para el usuario: el de la subida, o uno genérico si falló otra cosa. */
export function getImageErrorMessage(error: unknown): string {
  return error instanceof UploadError ? error.message : 'No pudimos guardar la imagen, intentá de nuevo.';
}
