import db from "../../data/morocco-cities.json";

export interface GalleryPhoto {
  id: string;
  pageid: number;
  title: string;
  description: string;
  landmark: string;
  image_url: string;
  thumbnail_url: string;
  width: number;
  height: number;
  photographer: string;
  license: string;
  license_url: string;
  file_page: string;
  attribution: string;
  role?: string;
}

export interface GalleryCity {
  id: string;
  name: string;
  name_ar: string;
  country: string;
  description: string;
  cover_image: GalleryPhoto;
  gallery: GalleryPhoto[];
}

export interface GalleryDatabase {
  database_name: string;
  version: string;
  generated_at: string;
  source: string;
  source_api: string;
  total_cities: number;
  total_photos: number;
  cities: GalleryCity[];
  stop_images: Record<string, GalleryPhoto>;
}

export const galleryDb = db as GalleryDatabase;
export const GALLERY_CITIES = galleryDb.cities;
export const STOP_IMAGES = galleryDb.stop_images ?? {};

export function getGalleryCity(id: string): GalleryCity | undefined {
  return GALLERY_CITIES.find((city) => city.id === id);
}

export function getStopImage(stopId: string): GalleryPhoto | undefined {
  return STOP_IMAGES[stopId];
}

export function getStopImageUrl(stopId: string, fallback: string): string {
  return getStopImage(stopId)?.thumbnail_url ?? fallback;
}

export function getCityCover(id: string): GalleryPhoto | undefined {
  return getGalleryCity(id)?.cover_image;
}
