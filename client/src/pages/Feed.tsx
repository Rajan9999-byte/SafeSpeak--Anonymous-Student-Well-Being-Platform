import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Heart, MessageCircle, Flag, ChevronDown, ChevronUp, Plus, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { TrendingSidebar } from "@/components/TrendingSidebar";

const CATEGORIES = [
  { value: "stress", label: "Stress" },
  { value: "academics", label: "Academics" },
  { value: "relationships", label: "Relationships" },
  { value: "mental_health", label: "Mental Health" },
  { value: "other", label: "Other" },
];

const REPORT_REASONS = [
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "spam", label: "Spam" },
  { value: "harmful", label: "Harmful or dangerous" },
  { value: "off_topic", label: "Off-topic" },
  { value: "other", label: "Other" },
];

export default function Feed() {
  const { user, isAuthenticated } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("other");
  const [postContent, setPostContent] = useState("");
  const [page, setPage] = useState(0);
  const [expandedPostId, setExpandedPostId] = useState<number | null>(null);

  const postsQuery = trpc.posts.list.useQuery({ limit: 10, offset: page * 10 });
  const createPostMutation = trpc.posts.create.useMutation();

  const handleCreatePost = async () => {
    if (!postContent.trim()) {
      toast.error("Please write something before posting");
      return;
    }

    try {
      await createPostMutation.mutateAsync({
        content: postContent,
        category: selectedCategory as any,
      });
      setPostContent("");
      setSelectedCategory("other");
      setIsCreateOpen(false);
      toast.success("Post shared anonymously!");
      postsQuery.refetch();
    } catch (error) {
      toast.error("Failed to create post");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost">← Back</Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Community Feed</h1>
          {isAuthenticated ? (
            <Button onClick={() => setIsCreateOpen(true)} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              New Post
            </Button>
          ) : (
            <a href={getLoginUrl()}>
              <Button className="bg-primary hover:bg-primary/90">Sign In</Button>
            </a>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Feed Column */}
          <div className="lg:col-span-2">
            {/* Info Banner for Non-Authenticated Users */}
        {!isAuthenticated && (
          <Card className="p-4 mb-8 border border-primary/30 bg-primary/5">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Join SafeSpeak to share your thoughts</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Sign in to post anonymously, track your mood, and connect with the community.
                </p>
                <a href={getLoginUrl()} className="mt-3 inline-block">
                  <Button size="sm" className="bg-primary hover:bg-primary/90">
                    Sign In Now
                  </Button>
                </a>
              </div>
            </div>
          </Card>
        )}

        {/* Create Post Dialog */}
        {isAuthenticated && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Share Your Thoughts Anonymously</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Textarea
                  placeholder="What's on your mind? (Your identity will be protected)"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="min-h-32 resize-none"
                />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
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
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreatePost}
                    disabled={createPostMutation.isPending}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {createPostMutation.isPending ? "Posting..." : "Post Anonymously"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Posts List */}
        <div className="space-y-4">
          {postsQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 animate-pulse">
                  <div className="h-4 w-24 bg-muted rounded mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-3 w-full bg-muted rounded"></div>
                    <div className="h-3 w-5/6 bg-muted rounded"></div>
                  </div>
                </Card>
              ))}
            </div>
          ) : postsQuery.data && postsQuery.data.length > 0 ? (
            postsQuery.data.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                isExpanded={expandedPostId === post.id}
                onToggleExpand={() =>
                  setExpandedPostId(expandedPostId === post.id ? null : post.id)
                }
                onPostsUpdate={() => postsQuery.refetch()}
                isAuthenticated={isAuthenticated}
              />
            ))
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">
                No posts yet. Be the first to share your thoughts!
              </p>
            </Card>
          )}
        </div>

            {/* Pagination */}
            {postsQuery.data && postsQuery.data.length > 0 && (
              <div className="flex gap-4 justify-center mt-8">
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  ← Previous
                </Button>
                <span className="flex items-center text-muted-foreground">
                  Page {page + 1}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={postsQuery.data.length < 10}
                >
                  Next →
                </Button>
              </div>
            )}
          </div>

          {/* Trending Sidebar */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <TrendingSidebar />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({
  post,
  isExpanded,
  onToggleExpand,
  onPostsUpdate,
  isAuthenticated,
}: {
  post: any;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onPostsUpdate: () => void;
  isAuthenticated: boolean;
}) {
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("inappropriate");
  const [reportDescription, setReportDescription] = useState("");

  const commentsQuery = trpc.comments.getByPostId.useQuery({ postId: post.id });
  const reactionsQuery = trpc.reactions.getCount.useQuery({ postId: post.id });
  const addReactionMutation = trpc.reactions.add.useMutation();
  const createCommentMutation = trpc.comments.create.useMutation();
  const createReportMutation = trpc.reports.create.useMutation();

  const handleAddReaction = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to react to posts");
      return;
    }
    try {
      await addReactionMutation.mutateAsync({
        postId: post.id,
        reactionType: "heart",
      });
      reactionsQuery.refetch();
    } catch (error) {
      toast.error("Failed to add reaction");
    }
  };

  const handleAddComment = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to comment");
      return;
    }
    if (!commentContent.trim()) {
      toast.error("Please write a comment");
      return;
    }

    try {
      await createCommentMutation.mutateAsync({
        postId: post.id,
        content: commentContent,
      });
      setCommentContent("");
      setIsCommentOpen(false);
      toast.success("Comment added!");
      commentsQuery.refetch();
    } catch (error) {
      toast.error("Failed to add comment");
    }
  };

  const handleReportPost = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to report posts");
      return;
    }
    try {
      await createReportMutation.mutateAsync({
        postId: post.id,
        reason: reportReason as any,
        description: reportDescription || undefined,
      });
      setReportReason("inappropriate");
      setReportDescription("");
      setIsReportOpen(false);
      toast.success("Post reported. Thank you for helping keep SafeSpeak safe.");
    } catch (error) {
      toast.error("Failed to report post");
    }
  };

  const categoryLabel = CATEGORIES.find((c) => c.value === post.category)?.label || "Other";

  return (
    <Card className="p-6 border border-border hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-semibold text-foreground">{post.anonymousAlias}</span>
            <span className="inline-block px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
              {categoryLabel}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString()} at{" "}
            {new Date(post.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      <p className="text-foreground leading-relaxed mb-4">{post.content}</p>

      {/* Interactions */}
      <div className="flex items-center gap-4 pt-4 border-t border-border">
        <button
          onClick={handleAddReaction}
          className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors disabled:opacity-50"
          disabled={addReactionMutation.isPending}
        >
          <Heart className="w-4 h-4" />
          <span className="text-sm">{reactionsQuery.data?.count || 0}</span>
        </button>
        <button
          onClick={() => {
            if (!isAuthenticated) {
              toast.error("Please sign in to comment");
              return;
            }
            setIsCommentOpen(!isCommentOpen);
          }}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">{commentsQuery.data?.length || 0}</span>
        </button>
        <button
          onClick={() => {
            if (!isAuthenticated) {
              toast.error("Please sign in to report posts");
              return;
            }
            setIsReportOpen(true);
          }}
          className="flex items-center gap-2 text-muted-foreground hover:text-destructive transition-colors ml-auto"
        >
          <Flag className="w-4 h-4" />
          <span className="text-sm">Report</span>
        </button>
      </div>

      {/* Report Dialog */}
      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Report Post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={reportReason} onValueChange={setReportReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                {REPORT_REASONS.map((reason) => (
                  <SelectItem key={reason.value} value={reason.value}>
                    {reason.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Textarea
              placeholder="Additional details (optional)"
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              className="resize-none min-h-20"
            />
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setIsReportOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleReportPost}
                disabled={createReportMutation.isPending}
                className="bg-destructive hover:bg-destructive/90"
              >
                {createReportMutation.isPending ? "Reporting..." : "Report Post"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Comments Section */}
      {isExpanded && (
        <div className="mt-6 pt-6 border-t border-border space-y-4">
          {isCommentOpen && (
            <div className="space-y-3 bg-secondary/30 p-4 rounded-lg">
              <Textarea
                placeholder="Share a supportive comment (anonymous)"
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                className="resize-none min-h-20"
              />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsCommentOpen(false);
                    setCommentContent("");
                  }}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleAddComment}
                  disabled={createCommentMutation.isPending}
                  className="bg-primary hover:bg-primary/90"
                >
                  {createCommentMutation.isPending ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            </div>
          )}

          {commentsQuery.data && commentsQuery.data.length > 0 ? (
            <div className="space-y-3">
              {commentsQuery.data.map((comment) => (
                <div key={comment.id} className="bg-card/50 p-4 rounded-lg border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-sm text-foreground">
                      {comment.anonymousAlias}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-foreground">{comment.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No comments yet. Be the first to respond!
            </p>
          )}
        </div>
      )}

      {/* Expand/Collapse Button */}
      <button
        onClick={onToggleExpand}
        className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mt-4 text-sm font-medium"
      >
        {isExpanded ? (
          <>
            <ChevronUp className="w-4 h-4" />
            Hide Comments
          </>
        ) : (
          <>
            <ChevronDown className="w-4 h-4" />
            View Comments
          </>
        )}
      </button>
    </Card>
  );
}
