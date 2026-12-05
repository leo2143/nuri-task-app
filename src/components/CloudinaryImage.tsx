const UPLOAD_SEGMENT = '/image/upload/';

interface CloudinaryImageProps {
  imageUrl: string;
  alt: string;
  width?: number;
  className?: string;
}

/** Agrega formato y calidad automáticos y un ancho máximo a las URLs de Cloudinary*/
function toOptimizedUrl(url: string, width: number): string {
  if (!url.startsWith('https://res.cloudinary.com/') || !url.includes(UPLOAD_SEGMENT)) {
    return url;
  }
  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}f_auto,q_auto,c_limit,w_${width}/`);
}

/** Imagen con carga diferida que usa la URL optimizada de Cloudinary. */
export function CloudinaryImage({ imageUrl, alt, width = 800, className = '' }: CloudinaryImageProps) {
  return (
    <img
      src={toOptimizedUrl(imageUrl, width)}
      alt={alt}
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
