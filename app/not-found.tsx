"use client";

import { Button } from "@/components/ui/button";
import { Compass, ArrowLeft, Home } from "lucide-react";
import { TEXT_CONTENT } from "@/lib/text-content";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter();

  const handleRetrace = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/daily-hub');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#1b140e] border border-amber-700/35 rounded-xl p-8 text-center shadow-2xl">
        <div className="mb-4 mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 border border-amber-500/35">
          <Compass className="h-6 w-6 text-amber-400" />
        </div>

        <h1 className="text-2xl font-serif font-bold text-amber-100 mb-3">
          {TEXT_CONTENT.errorPage.notFound.title}
        </h1>

        <div className="bg-amber-950/40 border border-amber-800/35 rounded-lg p-3.5 mb-4">
          <p className="text-amber-200 text-sm">
            {TEXT_CONTENT.errorPage.notFound.description}
          </p>
        </div>

        <p className="text-amber-100/75 text-sm leading-relaxed mb-6">
          {TEXT_CONTENT.errorPage.notFound.subtext}
        </p>

        <div className="space-y-2.5">
          <Link href="/daily-hub" className="block w-full">
            <Button className="w-full bg-amber-600 hover:bg-amber-700 text-amber-50 gap-2">
              <Home className="h-4 w-4" />
              {TEXT_CONTENT.errorPage.notFound.return}
            </Button>
          </Link>

          <Button
            variant="outline"
            onClick={handleRetrace}
            className="w-full border-amber-600/40 text-amber-200 hover:bg-amber-900/30 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            {TEXT_CONTENT.errorPage.notFound.retrace}
          </Button>
        </div>
      </div>
    </div>
  );
} 