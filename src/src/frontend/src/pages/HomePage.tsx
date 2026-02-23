import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { TalkCard } from "../components/TalkCard";
import { useTalksSorted } from "../hooks/useQueries";
import { ArrowRight, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function HomePage() {
  const { data: popularTalks, isLoading } = useTalksSorted(true);

  const featuredTalks = popularTalks?.slice(0, 6) || [];

  return (
    <div className="container mx-auto px-4 py-12 space-y-20">
      {/* Hero Section */}
      <section className="text-center space-y-8 py-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-full text-accent text-sm font-medium">
          <Sparkles className="h-4 w-4" />
          <span>Discover talks that inspire a better life</span>
        </div>
        
        <h1 className="font-serif text-5xl md:text-7xl font-bold leading-tight max-w-4xl mx-auto">
          <span className="block text-foreground">Transform Your Life</span>
          <span className="block text-primary mt-2">One Talk at a Time</span>
        </h1>
        
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Explore curated talks on health, fitness, mindfulness, and wellness from experts
          and enthusiasts building better lifestyles.
        </p>
        
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button asChild size="lg" className="gap-2">
            <Link to="/browse">
              Browse All Talks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/submit">Submit a Talk</Link>
          </Button>
        </div>
      </section>

      {/* Featured/Popular Talks Section */}
      <section className="space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-4xl font-semibold text-foreground">
              Popular Talks
            </h2>
            <p className="text-muted-foreground mt-2">
              Most loved by our community
            </p>
          </div>
          <Button asChild variant="ghost" className="gap-2">
            <Link to="/browse">
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-[280px] w-full" />
              </div>
            ))}
          </div>
        ) : featuredTalks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTalks.map((talk) => (
              <TalkCard key={talk.id.toString()} talk={talk} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-muted/30 rounded-lg">
            <p className="text-muted-foreground">
              No talks yet. Be the first to submit one!
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link to="/submit">Submit a Talk</Link>
            </Button>
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/10 to-background rounded-2xl p-12 md:p-16 text-center space-y-6">
        <h2 className="font-serif text-4xl font-semibold text-foreground">
          Share Your Wisdom
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Have insights on living a healthier, more balanced life? Share your talk
          with our growing community and inspire others on their wellness journey.
        </p>
        <Button asChild size="lg" className="gap-2">
          <Link to="/submit">
            Submit Your Talk
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
