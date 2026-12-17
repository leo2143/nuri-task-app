import { useState, useEffect } from 'react';
import { MoodboardGrid } from '../../components/MoodboardGrid';
import type { IMoodboardImage } from '../../interfaces';
import { moodboardService } from '../../services/moodboardService';
import { offlineStorage } from '../../utils/offlineStorage';
import StateMessage from '../../components/StateMessage';
import { ConfirmModal, Spinner } from '../../components/ui';

/** Pantalla del moodboard del usuario con su tablero de imágenes. */
export default function Moodboard() {
  const [images, setImages] = useState<IMoodboardImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  useEffect(() => {
    void loadMoodboard();
  }, []);

  /** Carga el moodboard y lo guarda para uso sin conexión; si falla usa la copia guardada. */
  const loadMoodboard = async (showLoading = true) => {
    try {
      if (showLoading) setIsLoading(true);
      setLoadError(false);
      const moodboard = await moodboardService.getMoodboard();
      if (moodboard) {
        setImages(moodboard.images || []);
        offlineStorage.save('moodboard', moodboard.images || []);
      }
    } catch (err) {
      const cached = offlineStorage.load<IMoodboardImage[]>('moodboard');
      if (cached) {
        setImages(cached);
      } else {
        console.error('Error loading moodboard:', err);
        setLoadError(true);
      }
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  /** Agrega una imagen al moodboard y recarga el tablero. */
  const handleImageAdd = async (image: IMoodboardImage) => {
    try {
      await moodboardService.addImage({
        imageUrl: image.imageUrl,
        imageAlt: image.imageAlt,
        imagePositionNumber: image.imagePositionNumber,
      });
      await loadMoodboard(false);
    } catch (err) {
      console.error('Error adding image:', err);
      setOperationError('No pudimos agregar la imagen, intentá de nuevo.');
    }
  };

  /** Reemplaza una imagen del moodboard y recarga el tablero. */
  const handleImageEdit = async (imageId: string, newImage: IMoodboardImage) => {
    try {
      await moodboardService.updateImage(imageId, {
        imageUrl: newImage.imageUrl,
        imageAlt: newImage.imageAlt,
        imagePositionNumber: newImage.imagePositionNumber,
      });
      await loadMoodboard(false);
    } catch (err) {
      console.error('Error updating image:', err);
      setOperationError('No pudimos actualizar la imagen, intentá de nuevo.');
    }
  };

  /** Elimina una imagen del moodboard y recarga el tablero. */
  const handleImageRemove = async (imageId: string) => {
    try {
      await moodboardService.deleteImage(imageId);
      await loadMoodboard(false);
    } catch (err) {
      console.error('Error removing image:', err);
      setOperationError('No pudimos eliminar la imagen, intentá de nuevo.');
    }
  };

  if (loadError) {
    return (
      <section className="bg-background">
        <StateMessage itemName="el moodboard" variant="error" />
      </section>
    );
  }

  return (
    <section className="bg-background">
      <ConfirmModal
        isOpen={!!operationError}
        onClose={() => setOperationError(null)}
        onConfirm={() => setOperationError(null)}
        title="¡Ups!"
        message={operationError || ''}
        confirmText="Cerrar"
        variant="danger"
      />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Spinner size="xl" />
          <p className="mt-4 text-tertiary/70">Cargando moodboard...</p>
        </div>
      ) : (
        <MoodboardGrid
          images={images}
          onImageAdd={handleImageAdd}
          onImageEdit={handleImageEdit}
          onImageRemove={handleImageRemove}
          onUploadError={setOperationError}
        />
      )}
    </section>
  );
}
