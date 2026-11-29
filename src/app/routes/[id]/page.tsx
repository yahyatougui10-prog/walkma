import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getRoute, ROUTES } from "@/lib/data/routes";
import { RouteDetailClient } from "@/components/route/route-detail-client";

export function generateStaticParams() {
  return ROUTES.map((route) => ({ id: route.id }));
}

export default async function RouteDetailPage({
  params,
}: PageProps<"/routes/[id]">) {
  const { id } = await params;
  const route = getRoute(id);
  if (!route) notFound();

  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-muted-foreground">
          Loading…
        </div>
      }
    >
      <RouteDetailClient key={route.id} route={route} />
    </Suspense>
  );
}
