"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategoryData } from "@/lib/category-data";

export default function CategoryPage() {
  const params = useParams();
  const slug = params ? (params["slug"] as string) : "";
  const categoryData = getCategoryData(slug);

  if (!params || !categoryData) {
    return (
      <div className="min-h-screen bg-zinc-950 text-amber-50 pb-24">
        <div className="container mx-auto px-4 py-10 max-w-3xl" role="main" aria-label="category-not-found-section">
          <div className="mb-6">
            <Link href="/quests">
              <Button variant="outline" size="sm" className="border-amber-700/40 text-amber-200 hover:bg-amber-950/40 gap-1.5">
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Back to quests
              </Button>
            </Link>
          </div>
          <Card className="medieval-card" aria-label="category-not-found-card">
            <CardHeader>
              <CardTitle className="font-serif text-amber-200">Category not found</CardTitle>
              <CardDescription>
                We couldn&apos;t find the category &quot;{slug}&quot;.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-zinc-400">
                Return to your quests board to view all active habit categories.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-amber-50 pb-24">
      <div className="container mx-auto px-4 py-8 max-w-6xl" role="main" aria-label="category-content-section">
        <div className="mb-6">
          <Link href="/quests">
            <Button variant="outline" size="sm" className="border-amber-700/40 text-amber-200 hover:bg-amber-950/40 gap-1.5">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back to quests
            </Button>
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-amber-200 tracking-tight">
            {categoryData.name}
          </h1>
          <p className="text-zinc-400 mt-2 text-sm sm:text-base">{categoryData.description}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" aria-label="category-cards-grid">
          {categoryData.items.map((item) => (
            <Card key={item.id} className="medieval-card overflow-hidden flex flex-col" aria-label={`${item.name}-card`}>
              <div
                className="h-44 bg-cover bg-center border-b border-amber-900/30"
                style={{ backgroundImage: `url(${item.image})` }}
                aria-label={`${item.name}-image`}
              />
              <CardHeader className="pb-2">
                <CardTitle className="font-serif text-base text-amber-100">{item.name}</CardTitle>
                <CardDescription className="text-xs text-amber-300/75">{item.subtitle}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-xs text-zinc-400 leading-relaxed">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
