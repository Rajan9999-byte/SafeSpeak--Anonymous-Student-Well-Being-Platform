import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Flame, TrendingUp, Heart, Calendar, Plus } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";

const MOOD_EMOJIS = [
  { score: 1, emoji: "😢", label: "Very Bad" },
  { score: 2, emoji: "😞", label: "Bad" },
  { score: 3, emoji: "😐", label: "Okay" },
  { score: 4, emoji: "🙂", label: "Good" },
  { score: 5, emoji: "😄", label: "Great" },
];

const CATEGORIES = [
  { value: "stress", label: "Stress" },
  { value: "academics", label: "Academics" },
  { value: "relationships", label: "Relationships" },
  { value: "mental_health", label: "Mental Health" },
  { value: "other", label: "Other" },
];

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("other");
  const [postContent, setPostContent] = useState("");
  const [moodNote, setMoodNote] = useState("");

  const moodHistoryQuery = trpc.mood.getHistory.useQuery({ limit: 30 });
  const todayMoodQuery = trpc.mood.getTodayCheckin.useQuery();
  const userPostsQuery = trpc.posts.getUserPosts.useQuery();
  const createMoodMutation = trpc.mood.checkin.useMutation();
  const createPostMutation = trpc.posts.create.useMutation();

  const handleMoodCheckin = async () => {
    if (selectedMood === null) {
      toast.error("Please select a mood");
      return;
    }

    const moodData = MOOD_EMOJIS.find((m) => m.score === selectedMood);
    if (!moodData) return;

    try {
      await createMoodMutation.mutateAsync({
        moodScore: selectedMood,
        emoji: moodData.emoji,
        note: moodNote || undefined,
      });
      setSelectedMood(null);
      setMoodNote("");
      toast.success("Mood check-in recorded!");
      todayMoodQuery.refetch();
      moodHistoryQuery.refetch();
    } catch (error) {
      toast.error("Failed to record mood");
    }
  };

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
      userPostsQuery.refetch();
    } catch (error) {
      toast.error("Failed to create post");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Dashboard</h1>
          <p className="text-muted-foreground mb-6">Please sign in to view your dashboard</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const moodData = moodHistoryQuery.data
    ? moodHistoryQuery.data.map((m) => ({
        date: new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: m.moodScore,
        emoji: m.emoji,
      }))
    : [];

  const moodCounts = moodData.reduce(
    (acc, m) => {
      acc[m.score] = (acc[m.score] || 0) + 1;
      return acc;
    },
    {} as Record<number, number>
  );

  const moodDistribution = MOOD_EMOJIS.map((m) => ({
    name: m.emoji,
    count: moodCounts[m.score] || 0,
  }));

  const streakDays = calculateStreak(moodHistoryQuery.data || []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost">← Back</Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">My Dashboard</h1>
          <div className="w-24"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Welcome back!</h2>
          <p className="text-muted-foreground">Track your mood, share your thoughts, and celebrate your progress. Your identity remains completely private.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatCard
            icon={<Flame className="w-6 h-6 text-orange-500" />}
            label="Current Streak"
            value={`${streakDays} days`}
            description="Keep checking in daily!"
          />
          <StatCard
            icon={<Heart className="w-6 h-6 text-red-500" />}
            label="Average Mood"
            value={
              moodData.length > 0
                ? (moodData.reduce((sum, m) => sum + m.score, 0) / moodData.length).toFixed(1)
                : "—"
            }
            description="Based on last 30 days"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-primary" />}
            label="Posts Shared"
            value={userPostsQuery.data?.length || 0}
            description="Anonymous contributions"
          />
        </div>

        {/* Mood Check-in Section */}
        <Card className="p-8 mb-8 border border-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Calendar className="w-6 h-6 text-primary" />
                How are you feeling today?
              </h3>
              <p className="text-muted-foreground mt-1">
                {todayMoodQuery.data
                  ? "You already checked in today. Great job staying consistent!"
                  : "Take a moment to reflect on your mood"}
              </p>
            </div>
          </div>

          {!todayMoodQuery.data && (
            <div className="space-y-4">
              <div className="flex justify-between gap-2">
                {MOOD_EMOJIS.map((mood) => (
                  <button
                    key={mood.score}
                    onClick={() => setSelectedMood(mood.score)}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all transform hover:scale-110 ${
                      selectedMood === mood.score
                        ? "border-primary bg-primary/10 scale-110"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="text-4xl mb-2">{mood.emoji}</div>
                    <div className="text-xs font-medium text-foreground">{mood.label}</div>
                  </button>
                ))}
              </div>

              <Textarea
                placeholder="Optional: Add a note about your day..."
                value={moodNote}
                onChange={(e) => setMoodNote(e.target.value)}
                className="resize-none min-h-20"
              />

              <Button
                onClick={handleMoodCheckin}
                disabled={selectedMood === null || createMoodMutation.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {createMoodMutation.isPending ? "Recording..." : "Record Mood"}
              </Button>
            </div>
          )}

          {todayMoodQuery.data && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">{todayMoodQuery.data.emoji}</div>
              <p className="text-lg text-foreground font-medium">
                You checked in as <span className="text-primary">{MOOD_EMOJIS.find((m) => m.emoji === todayMoodQuery.data?.emoji)?.label}</span>
              </p>
              {todayMoodQuery.data.note && (
                <p className="text-muted-foreground mt-2 italic">"{todayMoodQuery.data.note}"</p>
              )}
            </div>
          )}
        </Card>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Mood Trend */}
          <Card className="p-6 border border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">Mood Trend (Last 30 Days)</h3>
            {moodData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={moodData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--muted-foreground)" />
                  <YAxis domain={[1, 5]} stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="var(--primary)"
                    dot={{ fill: "var(--primary)", r: 4 }}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-72 flex items-center justify-center text-muted-foreground">
                Start checking in to see your mood trend
              </div>
            )}
          </Card>

          {/* Mood Distribution */}
          <Card className="p-6 border border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">Mood Distribution</h3>
            {moodDistribution.some((m) => m.count > 0) ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={moodDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--muted-foreground)" />
                  <YAxis stroke="var(--muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "0.5rem",
                    }}
                  />
                  <Bar dataKey="count" fill="var(--primary)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-72 flex items-center justify-center text-muted-foreground">
                Your mood distribution will appear here
              </div>
            )}
          </Card>
        </div>

        {/* My Posts Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold text-foreground">My Anonymous Posts</h3>
            <Button onClick={() => setIsCreateOpen(true)} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              New Post
            </Button>
          </div>

          {/* Create Post Dialog */}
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

          {/* Posts List */}
          <div className="space-y-4">
            {userPostsQuery.isLoading ? (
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
            ) : userPostsQuery.data && userPostsQuery.data.length > 0 ? (
              userPostsQuery.data.map((post) => (
                <Card key={post.id} className="p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-foreground">{post.anonymousAlias}</span>
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
                          {CATEGORIES.find((c) => c.value === post.category)?.label || "Other"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-foreground leading-relaxed">{post.content}</p>
                </Card>
              ))
            ) : (
              <Card className="p-12 text-center border border-border">
                <p className="text-muted-foreground text-lg">
                  You haven't shared any posts yet. Start by clicking "New Post"!
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  description: string;
}) {
  return (
    <Card className="p-6 border border-border">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <h3 className="text-sm font-medium text-muted-foreground mb-1">{label}</h3>
      <p className="text-3xl font-bold text-foreground mb-2">{value}</p>
      <p className="text-xs text-muted-foreground">{description}</p>
    </Card>
  );
}

function calculateStreak(moodHistory: any[]): number {
  if (moodHistory.length === 0) return 0;

  const sortedByDate = [...moodHistory].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  for (const mood of sortedByDate) {
    const moodDate = new Date(mood.createdAt);
    moodDate.setHours(0, 0, 0, 0);

    const diffTime = currentDate.getTime() - moodDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    if (diffDays === streak) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
