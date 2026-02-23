import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Talk {
    id: TalkId;
    title: string;
    creator: Principal;
    estimatedDurationMinutes: bigint;
    upvoteCount: bigint;
    submissionTimestamp: Time;
    date: Time;
    description: string;
    speakerName: string;
    category: Category;
}
export type Time = bigint;
export interface Comment {
    id: bigint;
    content: string;
    author: Principal;
    talkId: TalkId;
    timestamp: bigint;
}
export type TalkId = bigint;
export interface UserProfile {
    name: string;
}
export enum Category {
    mentalWellness = "mentalWellness",
    mindfulness = "mindfulness",
    fitness = "fitness",
    workLifeBalance = "workLifeBalance",
    nutrition = "nutrition",
    health = "health"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(talkId: TalkId, content: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createTalk(title: string, speakerName: string, category: Category, description: string, date: Time, estimatedDurationMinutes: bigint): Promise<TalkId>;
    deleteComment(commentId: bigint): Promise<void>;
    deleteTalk(talkId: TalkId): Promise<void>;
    getAllTalks(): Promise<Array<Talk>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommentsForTalk(talkId: TalkId): Promise<Array<Comment>>;
    getTalk(talkId: TalkId): Promise<Talk | null>;
    getTalkUpvoteCount(talkId: TalkId): Promise<bigint>;
    getTalksByCategory(category: Category): Promise<Array<Talk>>;
    getTalksByCategorySorted(category: Category, sortByPopularity: boolean): Promise<Array<Talk>>;
    getTalksSorted(sortByPopularity: boolean): Promise<Array<Talk>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasUpvoted(talkId: TalkId): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    removeUpvote(talkId: TalkId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateTalk(talkId: TalkId, title: string, speakerName: string, category: Category, description: string, date: Time, estimatedDurationMinutes: bigint): Promise<void>;
    upvoteTalk(talkId: TalkId): Promise<void>;
}
