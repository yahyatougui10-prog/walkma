import { Suspense } from "react";
import { ExploreClient } from "@/components/route/explore-client";

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-24 text-muted-foreground">
          Loading…
        </div>
      }
    >
      <ExploreClient />
    </Suspense>
  );
}
