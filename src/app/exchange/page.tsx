import React, { Suspense } from "react";
import Link from "next/link";
import { ArrowLeftRight, PlusCircle } from "lucide-react";
import { PostFeed } from "@/components/posts/PostFeed";
import { Button } from "@/components/ui/button";

export default function ExchangePage() {
  return (
    <div>
      <div className="border-b border-violet-100 bg-gradient-to-r from-violet-50 via-fuchsia-50/50 to-amber-50/50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow">
              <ArrowLeftRight className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">
                Direct Community Swap
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                Exchange items or post an exchange request
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/create?type=exchange_offer">
              <Button className="bg-violet-700 hover:bg-violet-800">
                <PlusCircle className="h-4 w-4" />
                <span>Post Exchange Offer</span>
              </Button>
            </Link>
            <Link href="/create?type=exchange_request">
              <Button variant="outline" className="border-violet-300 text-violet-800 hover:bg-violet-50">
                <span>Post Exchange Request</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10">Loading exchanges...</div>}>
        <PostFeed
          section="exchange"
          title="Community Exchange Hub"
          subtitle="Browse items people want to swap and exchange requests from community members."
        />
      </Suspense>
    </div>
  );
}
