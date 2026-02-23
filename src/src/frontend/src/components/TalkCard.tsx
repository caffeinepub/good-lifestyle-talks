import { Link } from "@tanstack/react-router";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar, ArrowUp } from "lucide-react";
import type { Talk } from "../backend.d.ts";
import { getCategoryLabel, formatDate, formatDuration } from "../lib/helpers";

interface TalkCardProps {
  talk: Talk;
}

export function TalkCard({ talk }: TalkCardProps) {
  return (
    <Link to="/talks/$talkId" params={{ talkId: talk.id.toString() }}>
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer h-full border-border/50">
        <CardHeader className="space-y-3">
          <Badge variant="secondary" className="w-fit">
            {getCategoryLabel(talk.category)}
          </Badge>
          <h3 className="font-serif text-2xl font-semibold leading-tight group-hover:text-primary transition-colors">
            {talk.title}
          </h3>
          <p className="text-sm text-muted-foreground font-medium">by {talk.speakerName}</p>
        </CardHeader>

        <CardContent>
          <p className="text-foreground/80 line-clamp-3">{talk.description}</p>
        </CardContent>

        <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatDate(talk.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {formatDuration(talk.estimatedDurationMinutes)}
            </span>
          </div>
          <span className="flex items-center gap-1.5 font-medium">
            <ArrowUp className="h-4 w-4 text-accent" />
            {talk.upvoteCount.toString()}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
