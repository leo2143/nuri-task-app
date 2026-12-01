/**
 * Interface para el modelo de Moodboard (Tablero de Inspiración)
 * Representa un tablero visual con imágenes motivacionales
 */

/**
 * Interface para una imagen en el moodboard
 */
export interface IMoodboardImage {
  _id?: string;
  imageUrl: string;
  imageAlt: string;
  imagePositionNumber: number;
}

/**
 * Interface para el modelo de Moodboard
 */
export interface IMoodboard {
  _id?: string;
  title: string;
  userId: string;
  images: IMoodboardImage[];
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Interface para crear un nuevo moodboard
 */
export interface ICreateMoodboard {
  title: string;
  userId: string;
  images?: IMoodboardImage[];
}

/**
 * Interface para actualizar un moodboard
 */
export interface IUpdateMoodboard {
  title?: string;
  images?: IMoodboardImage[];
}

/**
 * Interface para agregar una imagen al moodboard
 */
export interface IAddMoodboardImage {
  imageUrl: string;
  imageAlt: string;
  imagePositionNumber: number;
}
