import { useState } from "react";
import { TalkCard } from "../components/TalkCard";
import { useTalksSorted, useTalksByCategory } from "../hooks/useQueries";
import { CATEGORIES } from "../lib/helpers";
import type { Category } from "../backend.d.ts";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter } from "lucide-react";

export function BrowsePage() {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [sortByPopularity, setSortByPopularity] = useState(true);

  const { data: allTalks, isLoading: isLoadingAll } = useTalksSorted(sortByPopularity);
  const { data: categoryTalks, isLoading: isLoadingCategory } = useTalksByCategory(
    selectedCategory,
    sortByPopularity
  );

  const talks = selectedCategory ? categoryTalks : allTalks;
  const isLoading = selectedCategory ? isLoadingCategory : isLoadingAll;

  return (
    <div className="container mx-auto px-4 py-12 space-y-8">
      <div className="space-y-4">
        <h1 className="font-serif text-5xl font-bold text-foreground">Browse Talks</h1>
        <p className="text-lg text-muted-foreground">
          Explore our collection of wellness and lifestyle talks
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Filter className="h-4 w-4" />
            <span>Filter:</span>
          </div>
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Button>
          {CATEGORIES.map((cat) => (
            <Button
              key={cat.value}
              variant={selectedCategory === cat.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat.value)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
            Sort by:
          </span>
          <Select
            value={sortByPopularity ? "popular" : "recent"}
            onValueChange={(value) => setSortByPopularity(value === "popular")}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="recent">Most Recent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filter Badge */}
      {selectedCategory && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Showing:</span>
          <Badge variant="secondary" className="gap-2">
            {CATEGORIES.find((c) => c.value === selectedCategory)?.label}
            <button
              onClick={() => setSelectedCategory(null)}
              className="hover:text-foreground"
            >
              ×
            </button>
          </Badge>
        </div>
      )}

      {/* Talks Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(9)].map((_, i) => (
            <Skeleton key={i} className="h-[320px] w-full" />
          ))}
        </div>
      ) : talks && talks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {talks.map((talk) => (
            <TalkCard key={talk.id.toString()} talk={talk} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-muted/30 rounded-lg">
          <p className="text-muted-foreground text-lg">
            {selectedCategory
              ? `No talks found in this category yet.`
              : "No talks available yet. Be the first to submit one!"}
          </p>
        </div>
      )}
    </div>
  );
}
