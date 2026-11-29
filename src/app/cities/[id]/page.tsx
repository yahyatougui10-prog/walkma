import { notFound } from "next/navigation";
import { getGalleryCity, GALLERY_CITIES } from "@/lib/gallery";
import { getCity, getRoutesByCity, type CityId } from "@/lib/data/routes";
import { CityGalleryClient } from "@/components/gallery/city-gallery-client";

export function generateStaticParams() {
  return GALLERY_CITIES.map((city) => ({ id: city.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/cities/[id]">) {
  const { id } = await params;
  const city = getGalleryCity(id);
  if (!city) return {};
  return {
    title: `${city.name} — WalkMa gallery`,
    description: `Ten authentic photographs of ${city.name}, Morocco, from Wikimedia Commons.`,
  };
}

export default async function CityGalleryPage({
  params,
}: PageProps<"/cities/[id]">) {
  const { id } = await params;
  const city = getGalleryCity(id);
  if (!city) notFound();

  const routeCount = getRoutesByCity(city.id as CityId).length;
  const cityInfo = getCity(city.id as CityId);

  return (
    <CityGalleryClient
      city={city}
      routeCount={routeCount}
      cityColor={cityInfo?.color ?? "#C0724A"}
    />
  );
}
