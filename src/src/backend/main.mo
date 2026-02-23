import Time "mo:core/Time";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Nat "mo:core/Nat";
import Int "mo:core/Int";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  module Category {
    public type T = {
      #health;
      #fitness;
      #nutrition;
      #mentalWellness;
      #mindfulness;
      #workLifeBalance;
    };

    public func toText(category : T) : Text {
      switch (category) {
        case (#health) { "Health" };
        case (#fitness) { "Fitness" };
        case (#nutrition) { "Nutrition" };
        case (#mentalWellness) { "Mental Wellness" };
        case (#mindfulness) { "Mindfulness" };
        case (#workLifeBalance) { "Work-Life Balance" };
      };
    };

    public func fromNat(category : Nat) : ?T {
      switch (category) {
        case (0) { ?#health };
        case (1) { ?#fitness };
        case (2) { ?#nutrition };
        case (3) { ?#mentalWellness };
        case (4) { ?#mindfulness };
        case (5) { ?#workLifeBalance };
        case (_) { null };
      };
    };
  };

  type Category = Category.T;

  public type TalkId = Nat;

  public type Talk = {
    id : TalkId;
    title : Text;
    speakerName : Text;
    category : Category;
    description : Text;
    date : Time.Time;
    estimatedDurationMinutes : Nat;
    creator : Principal;
    submissionTimestamp : Time.Time;
    upvoteCount : Nat;
  };

  module Comment {
    public type T = {
      id : Nat;
      talkId : TalkId;
      author : Principal;
      content : Text;
      timestamp : Int;
    };

    public func compare(comment1 : T, comment2 : T) : Order.Order {
      Int.compare(comment1.timestamp, comment2.timestamp);
    };
  };

  type Comment = Comment.T;

  public type UserProfile = {
    name : Text;
  };

  let talks = Map.empty<TalkId, Talk>();
  let comments = Map.empty<Nat, Comment>();
  let talkUpvotes = Map.empty<TalkId, Set.Set<Principal>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextTalkId : TalkId = 0;
  var nextCommentId : Nat = 0;

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Talk Management
  public shared ({ caller }) func createTalk(
    title : Text,
    speakerName : Text,
    category : Category,
    description : Text,
    date : Time.Time,
    estimatedDurationMinutes : Nat,
  ) : async TalkId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can create talks");
    };

    let talk : Talk = {
      id = nextTalkId;
      title;
      speakerName;
      category;
      description;
      date;
      estimatedDurationMinutes;
      creator = caller;
      submissionTimestamp = Time.now();
      upvoteCount = 0;
    };

    talks.add(nextTalkId, talk);
    talkUpvotes.add(nextTalkId, Set.empty<Principal>());
    nextTalkId += 1;
    talk.id;
  };

  public query func getTalk(talkId : TalkId) : async ?Talk {
    talks.get(talkId);
  };

  public query func getAllTalks() : async [Talk] {
    talks.values().toArray();
  };

  public query func getTalksByCategory(category : Category) : async [Talk] {
    let filtered = talks.values().filter(
      func(talk) {
        talk.category == category;
      }
    );
    filtered.toArray();
  };

  public shared ({ caller }) func updateTalk(
    talkId : TalkId,
    title : Text,
    speakerName : Text,
    category : Category,
    description : Text,
    date : Time.Time,
    estimatedDurationMinutes : Nat,
  ) : async () {
    let talk = switch (talks.get(talkId)) {
      case (null) { Runtime.trap("Talk not found") };
      case (?talk) { talk };
    };

    if (talk.creator != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only the creator or admin can update this talk");
    };

    let updatedTalk : Talk = {
      talk with
      title;
      speakerName;
      category;
      description;
      date;
      estimatedDurationMinutes;
    };

    talks.add(talkId, updatedTalk);
  };

  public shared ({ caller }) func deleteTalk(talkId : TalkId) : async () {
    let talk = switch (talks.get(talkId)) {
      case (null) { Runtime.trap("Talk not found") };
      case (?talk) { talk };
    };

    if (talk.creator != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only the creator or admin can delete this talk");
    };

    talks.remove(talkId);
    switch (talkUpvotes.get(talkId)) {
      case (null) { () };
      case (?_) { talkUpvotes.remove(talkId) };
    };
  };

  // Engagement System
  public shared ({ caller }) func upvoteTalk(talkId : TalkId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can upvote");
    };

    let talk = switch (talks.get(talkId)) {
      case (null) { Runtime.trap("Talk not found") };
      case (?talk) { talk };
    };

    let upvoters = switch (talkUpvotes.get(talkId)) {
      case (null) { Set.empty<Principal>() };
      case (?upvoters) { upvoters };
    };

    if (upvoters.contains(caller)) {
      Runtime.trap("You have already upvoted this talk");
    };

    upvoters.add(caller);
    let updatedTalk : Talk = {
      talk with
      upvoteCount = talk.upvoteCount + 1;
    };
    talkUpvotes.add(talkId, upvoters);
    talks.add(talkId, updatedTalk);
  };

  public shared ({ caller }) func removeUpvote(talkId : TalkId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can remove upvote");
    };

    let talk = switch (talks.get(talkId)) {
      case (null) { Runtime.trap("Talk not found") };
      case (?talk) { talk };
    };

    let upvoters = switch (talkUpvotes.get(talkId)) {
      case (null) { Set.empty<Principal>() };
      case (?upvoters) { upvoters };
    };

    if (not upvoters.contains(caller)) {
      Runtime.trap("You have not upvoted this talk");
    };

    upvoters.remove(caller);
    let updatedTalk : Talk = {
      talk with
      upvoteCount = if (talk.upvoteCount > 0) { talk.upvoteCount - 1 } else { 0 };
    };
    talkUpvotes.add(talkId, upvoters);
    talks.add(talkId, updatedTalk);
  };

  public query ({ caller }) func hasUpvoted(talkId : TalkId) : async Bool {
    let upvoters = switch (talkUpvotes.get(talkId)) {
      case (null) { Set.empty<Principal>() };
      case (?upvoters) { upvoters };
    };

    upvoters.contains(caller);
  };

  // Comment System
  public shared ({ caller }) func addComment(talkId : TalkId, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add comments");
    };

    switch (talks.get(talkId)) {
      case (null) { Runtime.trap("Talk not found") };
      case (?_) {};
    };

    let comment = {
      id = nextCommentId;
      talkId;
      author = caller;
      content;
      timestamp = Time.now();
    };

    comments.add(nextCommentId, comment);
    nextCommentId += 1;
    comment.id;
  };

  public query func getCommentsForTalk(talkId : TalkId) : async [Comment] {
    let filtered = comments.values().filter(
      func(comment) {
        comment.talkId == talkId;
      }
    );
    filtered.toArray().sort();
  };

  public shared ({ caller }) func deleteComment(commentId : Nat) : async () {
    let comment = switch (comments.get(commentId)) {
      case (null) { Runtime.trap("Comment not found") };
      case (?comment) { comment };
    };

    if (comment.author != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only the author or admin can delete this comment");
    };

    comments.remove(commentId);
  };

  // Sorting and Filtering
  public query func getTalksByCategorySorted(category : Category, sortByPopularity : Bool) : async [Talk] {
    let talksIterable = talks.values().filter(
      func(talk) {
        talk.category == category;
      }
    );

    let talksArray = talksIterable.toArray();

    if (sortByPopularity) {
      talksArray.sort(
        func(a, b) {
          if (a.upvoteCount != b.upvoteCount) {
            Nat.compare(b.upvoteCount, a.upvoteCount);
          } else {
            Int.compare(b.submissionTimestamp, a.submissionTimestamp);
          };
        }
      );
    } else {
      talksArray.sort(
        func(a, b) {
          Int.compare(b.submissionTimestamp, a.submissionTimestamp);
        }
      );
    };
  };

  public query func getTalksSorted(sortByPopularity : Bool) : async [Talk] {
    talks.values().toArray().sort(
      func(a, b) {
        switch (sortByPopularity, Nat.compare(a.upvoteCount, b.upvoteCount)) {
          case (true, #less) { #greater };
          case (true, #greater) { #less };
          case (_) { Int.compare(b.submissionTimestamp, a.submissionTimestamp) };
        };
      }
    );
  };

  public query func getTalkUpvoteCount(talkId : TalkId) : async Nat {
    switch (talks.get(talkId)) {
      case (null) { 0 };
      case (?talk) { talk.upvoteCount };
    };
  };
};
