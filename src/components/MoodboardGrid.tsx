import { useState } from 'react';
import { ImageUploadSlot } from './ImageUploadSlot';
import { useCloudinaryUpload, getImageErrorMessage } from '../hooks/useCloudinaryUpload';
import type { IMoodboardImage } from '../interfaces';

/** Posiciones del tablero y columnas que ocupa cada una en la grilla de 6 columnas. */
const GRID_LAYOUT = [
  { position: 1, colSpan: 3 },
  { position: 2, colSpan: 3 },
  { position: 3, colSpan: 3 },
  { position: 4, colSpan: 3 },
  { position: 5, colSpan: 2 },
  { position: 6, colSpan: 2 },
  { position: 7, colSpan: 2 },
  { position: 8, colSpan: 3 },
  { position: 9, colSpan: 3 }, 
  { position: 10, colSpan: 3 },
  { position: 11, colSpan: 3 },
];

/**
 * Arma el texto alternativo a partir de la posición del espacio. No se usa el nombre
 * del archivo: no describe la imagen y puede exponer datos privados.
 */
const getMoodboardImageAlt = (position: number) => `Imagen ${position} del moodboard`;

interface MoodboardGridProps {
  images: IMoodboardImage[];
  onImageAdd: (image: IMoodboardImage) => Promise<void>;
  onImageEdit?: (imageId: string, image: IMoodboardImage) => Promise<void>;
  onImageRemove?: (imageId: string) => Promise<void>;
  onUploadError: (message: string) => void;
}

/** Tablero de imágenes del moodboard con espacios por posición para agregar, reemplazar y eliminar. */
export function MoodboardGrid({ images, onImageAdd, onImageEdit, onImageRemove, onUploadError }: MoodboardGridProps) {
  const { upload } = useCloudinaryUpload();
  const [uploadingPosition, setUploadingPosition] = useState<number | null>(null);
  const [editingPosition, setEditingPosition] = useState<number | null>(null);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);

  const getImageAtPosition = (position: number) => {
    return images.find(img => img.imagePositionNumber === position);
  };

  /** Sube la imagen a Cloudinary y la agrega en la posición indicada. */
  const handleImageSelect = async (file: File, position: number) => {
    setUploadingPosition(position);
    try {
      const result = await upload(file);
      await onImageAdd({
        imageUrl: result.secure_url,
        imageAlt: getMoodboardImageAlt(position),
        imagePositionNumber: position,
      });
    } catch (err) {
      onUploadError(getImageErrorMessage(err));
    } finally {
      setUploadingPosition(null);
    }
  };

  /** Sube la imagen nueva a Cloudinary y reemplaza la existente. */
  const handleImageEdit = async (file: File, position: number, imageId: string) => {
    setEditingPosition(position);
    try {
      const result = await upload(file);
      await onImageEdit?.(imageId, {
        imageUrl: result.secure_url,
        imageAlt: getMoodboardImageAlt(position),
        imagePositionNumber: position,
      });
    } catch (err) {
      onUploadError(getImageErrorMessage(err));
    } finally {
      setEditingPosition(null);
    }
  };

  /** Elimina la imagen indicada. */
  const handleImageRemove = async (imageId: string) => {
    setDeletingImageId(imageId);
    if (onImageRemove) {
      await onImageRemove(imageId);
    }
    setDeletingImageId(null);
  };

  return (
    <section aria-labelledby="moodboard-title">
      <h2 id="moodboard-title" className="text-xl font-bold text-tertiary mb-2">
        Moodboard
      </h2>
      <p className="font-medium text-base text-tertiary/70 mb-6">
        Agregá imágenes para inspirarte a alcanzar tus Metas.
      </p>

      <div className="grid grid-cols-6 bg-white rounded-xl overflow-hidden shadow-sm">
        {GRID_LAYOUT.map((slot) => {
          const image = getImageAtPosition(slot.position);
          const isCurrentUploading = uploadingPosition === slot.position;
          const isCurrentEditing = editingPosition === slot.position;
          const colSpanClass = slot.colSpan === 2 ? 'col-span-2' : 'col-span-3';

          return (
            <ImageUploadSlot
              key={slot.position}
              imageUrl={image?.imageUrl}
              imageAlt={getMoodboardImageAlt(slot.position)}
              onImageSelect={(file) => handleImageSelect(file, slot.position)}
              onImageEdit={
                image?._id && onImageEdit
                  ? (file) => handleImageEdit(file, slot.position, image._id!)
                  : undefined
              }
              onImageRemove={
                image?._id && onImageRemove
                  ? () => handleImageRemove(image._id!)
                  : undefined
              }
              isUploading={isCurrentUploading || isCurrentEditing}
              isDeleting={deletingImageId === image?._id}
              className={`aspect-square ${colSpanClass}`}
            />
          );
        })}
      </div>
    </section>
  );
}
