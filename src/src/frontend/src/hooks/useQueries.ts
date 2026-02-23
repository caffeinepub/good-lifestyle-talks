import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { Talk, Comment, Category, TalkId } from "../backend.d.ts";

// Talk queries
export function useAllTalks() {
  const { actor, isFetching } = useActor();
  return useQuery<Talk[]>({
    queryKey: ["talks", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTalks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTalksSorted(sortByPopularity: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<Talk[]>({
    queryKey: ["talks", "sorted", sortByPopularity],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTalksSorted(sortByPopularity);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTalksByCategory(category: Category | null, sortByPopularity: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<Talk[]>({
    queryKey: ["talks", "category", category, sortByPopularity],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getTalksByCategorySorted(category, sortByPopularity);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useTalk(talkId: TalkId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Talk | null>({
    queryKey: ["talk", talkId?.toString()],
    queryFn: async () => {
      if (!actor || talkId === null) return null;
      return actor.getTalk(talkId);
    },
    enabled: !!actor && !isFetching && talkId !== null,
  });
}

// Comment queries
export function useComments(talkId: TalkId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Comment[]>({
    queryKey: ["comments", talkId?.toString()],
    queryFn: async () => {
      if (!actor || talkId === null) return [];
      return actor.getCommentsForTalk(talkId);
    },
    enabled: !!actor && !isFetching && talkId !== null,
  });
}

// Upvote queries
export function useHasUpvoted(talkId: TalkId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["upvote", talkId?.toString()],
    queryFn: async () => {
      if (!actor || talkId === null) return false;
      return actor.hasUpvoted(talkId);
    },
    enabled: !!actor && !isFetching && talkId !== null,
  });
}

export function useUpvoteCount(talkId: TalkId | null) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["upvoteCount", talkId?.toString()],
    queryFn: async () => {
      if (!actor || talkId === null) return BigInt(0);
      return actor.getTalkUpvoteCount(talkId);
    },
    enabled: !!actor && !isFetching && talkId !== null,
  });
}

// Mutations
export function useCreateTalk() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      speakerName,
      category,
      description,
      date,
      estimatedDurationMinutes,
    }: {
      title: string;
      speakerName: string;
      category: Category;
      description: string;
      date: bigint;
      estimatedDurationMinutes: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createTalk(
        title,
        speakerName,
        category,
        description,
        date,
        estimatedDurationMinutes
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["talks"] });
    },
  });
}

export function useUpvoteTalk() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (talkId: TalkId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.upvoteTalk(talkId);
    },
    onSuccess: (_data, talkId) => {
      queryClient.invalidateQueries({ queryKey: ["upvote", talkId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["upvoteCount", talkId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["talks"] });
      queryClient.invalidateQueries({ queryKey: ["talk", talkId.toString()] });
    },
  });
}

export function useRemoveUpvote() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (talkId: TalkId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.removeUpvote(talkId);
    },
    onSuccess: (_data, talkId) => {
      queryClient.invalidateQueries({ queryKey: ["upvote", talkId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["upvoteCount", talkId.toString()] });
      queryClient.invalidateQueries({ queryKey: ["talks"] });
      queryClient.invalidateQueries({ queryKey: ["talk", talkId.toString()] });
    },
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ talkId, content }: { talkId: TalkId; content: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addComment(talkId, content);
    },
    onSuccess: (_data, { talkId }) => {
      queryClient.invalidateQueries({ queryKey: ["comments", talkId.toString()] });
    },
  });
}

export function useDeleteComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ commentId, talkId }: { commentId: bigint; talkId: TalkId }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteComment(commentId);
    },
    onSuccess: (_data, { talkId }) => {
      queryClient.invalidateQueries({ queryKey: ["comments", talkId.toString()] });
    },
  });
}

export function useDeleteTalk() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (talkId: TalkId) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteTalk(talkId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["talks"] });
    },
  });
}

// User role queries
export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return "guest";
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}
