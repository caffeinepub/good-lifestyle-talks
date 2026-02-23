import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useCreateTalk } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CATEGORIES, datetimeLocalToTimestamp } from "../lib/helpers";
import type { Category } from "../backend.d.ts";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function SubmitTalkPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const createTalkMutation = useCreateTalk();

  const [formData, setFormData] = useState({
    title: "",
    speakerName: "",
    category: "" as Category | "",
    description: "",
    date: "",
    estimatedDurationMinutes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoggedIn) {
      toast.error("Please sign in to submit a talk");
      return;
    }

    if (
      !formData.title ||
      !formData.speakerName ||
      !formData.category ||
      !formData.description ||
      !formData.date ||
      !formData.estimatedDurationMinutes
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      const talkId = await createTalkMutation.mutateAsync({
        title: formData.title,
        speakerName: formData.speakerName,
        category: formData.category as Category,
        description: formData.description,
        date: datetimeLocalToTimestamp(formData.date),
        estimatedDurationMinutes: BigInt(formData.estimatedDurationMinutes),
      });

      toast.success("Talk submitted successfully!");
      navigate({ to: "/talks/$talkId", params: { talkId: talkId.toString() } });
    } catch (error) {
      toast.error("Failed to submit talk");
      console.error(error);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl text-center space-y-6">
        <h1 className="font-serif text-4xl font-bold text-foreground">Submit a Talk</h1>
        <p className="text-lg text-muted-foreground">
          Please sign in to submit a talk to the community.
        </p>
        <Button asChild variant="outline">
          <Link to="/browse">Browse Talks</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl space-y-8">
      <Button asChild variant="ghost" className="gap-2">
        <Link to="/browse">
          <ArrowLeft className="h-4 w-4" />
          Back to Browse
        </Link>
      </Button>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="font-serif text-4xl">Submit a Talk</CardTitle>
          <CardDescription className="text-base">
            Share your knowledge and insights with the community. Fill in the details about
            your lifestyle talk below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Talk Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Morning Routines for Better Energy"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="speakerName">Speaker Name *</Label>
              <Input
                id="speakerName"
                placeholder="Your name or the speaker's name"
                value={formData.speakerName}
                onChange={(e) => setFormData({ ...formData, speakerName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value as Category })
                }
                required
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Talk Date *</Label>
              <Input
                id="date"
                type="datetime-local"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Estimated Duration (minutes) *</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                placeholder="e.g., 45"
                value={formData.estimatedDurationMinutes}
                onChange={(e) =>
                  setFormData({ ...formData, estimatedDurationMinutes: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe what this talk covers and what attendees will learn..."
                className="min-h-[150px] resize-none"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate({ to: "/browse" })}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createTalkMutation.isPending}>
                {createTalkMutation.isPending ? "Submitting..." : "Submit Talk"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
