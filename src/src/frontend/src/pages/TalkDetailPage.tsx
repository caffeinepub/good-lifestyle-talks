import { useParams, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  useTalk,
  useComments,
  useHasUpvoted,
  useUpvoteTalk,
  useRemoveUpvote,
  useAddComment,
  useDeleteComment,
  useIsAdmin,
  useDeleteTalk,
} from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  getCategoryLabel,
  formatDate,
  formatDuration,
  formatRelativeTime,
} from "../lib/helpers";
import { ArrowUp, Calendar, Clock, MessageSquare, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export function TalkDetailPage() {
  const { talkId } = useParams({ strict: false });
  const navigate = useNavigate();
  const parsedTalkId = talkId ? BigInt(talkId) : null;

  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const userPrincipal = identity?.getPrincipal().toString();

  const { data: talk, isLoading: isTalkLoading } = useTalk(parsedTalkId);
  const { data: comments, isLoading: isCommentsLoading } = useComments(parsedTalkId);
  const { data: hasUpvoted } = useHasUpvoted(parsedTalkId);
  const { data: isAdmin } = useIsAdmin();

  const upvoteMutation = useUpvoteTalk();
  const removeUpvoteMutation = useRemoveUpvote();
  const addCommentMutation = useAddComment();
  const deleteCommentMutation = useDeleteComment();
  const deleteTalkMutation = useDeleteTalk();

  const [commentText, setCommentText] = useState("");

  const handleUpvote = async () => {
    if (!isLoggedIn) {
      toast.error("Please sign in to upvote");
      return;
    }
    if (!parsedTalkId) return;

    try {
      if (hasUpvoted) {
        await removeUpvoteMutation.mutateAsync(parsedTalkId);
        toast.success("Upvote removed");
      } else {
        await upvoteMutation.mutateAsync(parsedTalkId);
        toast.success("Talk upvoted!");
      }
    } catch (error) {
      toast.error("Failed to update upvote");
      console.error(error);
    }
  };

  const handleSubmitComment = async () => {
    if (!isLoggedIn) {
      toast.error("Please sign in to comment");
      return;
    }
    if (!parsedTalkId || !commentText.trim()) return;

    try {
      await addCommentMutation.mutateAsync({
        talkId: parsedTalkId,
        content: commentText.trim(),
      });
      setCommentText("");
      toast.success("Comment added!");
    } catch (error) {
      toast.error("Failed to add comment");
      console.error(error);
    }
  };

  const handleDeleteComment = async (commentId: bigint) => {
    if (!parsedTalkId) return;
    try {
      await deleteCommentMutation.mutateAsync({ commentId, talkId: parsedTalkId });
      toast.success("Comment deleted");
    } catch (error) {
      toast.error("Failed to delete comment");
      console.error(error);
    }
  };

  const handleDeleteTalk = async () => {
    if (!parsedTalkId) return;
    try {
      await deleteTalkMutation.mutateAsync(parsedTalkId);
      toast.success("Talk deleted");
      navigate({ to: "/browse" });
    } catch (error) {
      toast.error("Failed to delete talk");
      console.error(error);
    }
  };

  if (isTalkLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl space-y-6">
        <Skeleton className="h-12 w-32" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!talk) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl text-center">
        <h1 className="font-serif text-3xl font-bold text-foreground mb-4">Talk Not Found</h1>
        <Button asChild variant="outline">
          <Link to="/browse">Browse Talks</Link>
        </Button>
      </div>
    );
  }

  const isCreator = userPrincipal === talk.creator.toString();
  const canDelete = isAdmin || isCreator;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl space-y-8">
      <Button asChild variant="ghost" className="gap-2">
        <Link to="/browse">
          <ArrowLeft className="h-4 w-4" />
          Back to Browse
        </Link>
      </Button>

      <Card className="border-border/50">
        <CardHeader className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <Badge variant="secondary" className="w-fit">
              {getCategoryLabel(talk.category)}
            </Badge>
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2 text-destructive">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this talk?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the talk
                      and all its comments.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteTalk}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>

          <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-foreground">
            {talk.title}
          </h1>

          <p className="text-lg font-medium text-muted-foreground">by {talk.speakerName}</p>

          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {formatDate(talk.date)}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {formatDuration(talk.estimatedDurationMinutes)}
            </span>
            <Button
              onClick={handleUpvote}
              variant={hasUpvoted ? "default" : "outline"}
              size="sm"
              className="gap-2"
              disabled={upvoteMutation.isPending || removeUpvoteMutation.isPending}
            >
              <ArrowUp className="h-4 w-4" />
              {talk.upvoteCount.toString()}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="prose prose-lg max-w-none">
            <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {talk.description}
            </p>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {/* Comments Section */}
      <section className="space-y-6">
        <h2 className="font-serif text-3xl font-semibold text-foreground flex items-center gap-2">
          <MessageSquare className="h-6 w-6" />
          Discussion
        </h2>

        {isLoggedIn ? (
          <Card className="border-border/50">
            <CardContent className="pt-6 space-y-4">
              <Textarea
                placeholder="Share your thoughts..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="min-h-[100px] resize-none"
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmitComment}
                  disabled={!commentText.trim() || addCommentMutation.isPending}
                >
                  {addCommentMutation.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-border/50">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-4">Sign in to join the discussion</p>
            </CardContent>
          </Card>
        )}

        {isCommentsLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : comments && comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment) => {
              const isCommentAuthor = userPrincipal === comment.author.toString();
              const canDeleteComment = isAdmin || isCommentAuthor;

              return (
                <Card key={comment.id.toString()} className="border-border/50">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className="font-mono">
                            {comment.author.toString().slice(0, 8)}...
                          </span>
                          <span>•</span>
                          <span>{formatRelativeTime(comment.timestamp)}</span>
                        </div>
                        <p className="text-foreground/90 whitespace-pre-wrap">
                          {comment.content}
                        </p>
                      </div>
                      {canDeleteComment && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No comments yet. Be the first to share your thoughts!
          </div>
        )}
      </section>
    </div>
  );
}
