// frontend/src/app/all-tools/page.jsx
import AllToolsDirectory from "@/components/AllToolsDirectory";
import tools from "@/lib/tools";
import Link from "next/link";

export const metadata = {
  title: "All Tools — AllTools",
  description: "Browse all conversion, compression, archive and productivity tools",
};

export default function AllToolsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold">All Tools</h1>
            <p className="text-gray-500 mt-1">Browse tool categories or search across all {tools.length} PDF, image, developer, calculator, unit, data, SEO, and network utilities.</p>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <Link href="/" className="text-sm text-indigo-600 hover:underline">Back to home</Link>
            <Link href="/convert" className="text-sm text-gray-700 hover:text-indigo-600">Convert</Link>
            <Link href="/convert/archives" className="text-sm text-gray-700 hover:text-indigo-600">Archive</Link>
          </div>
        </div>

        {/* Client-side interactive category directory & live search */}
        <AllToolsDirectory initialTools={tools} />
      </div>
    </div>
  );
}
