import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, CheckCircle, Trash2, Eye, Shield, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Link } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export default function AdminPanel() {
  const { user, isAuthenticated } = useAuth();
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [selectedAction, setSelectedAction] = useState<"reviewed" | "dismissed" | "removed">("reviewed");

  const reportsQuery = trpc.reports.getPending.useQuery();
  const updateReportMutation = trpc.reports.updateStatus.useMutation();
  const moodTrendsQuery = trpc.mood.getHistory.useQuery({ limit: 30 });

  // Redirect if not admin
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">You don't have permission to access the admin panel.</p>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleUpdateReport = async () => {
    if (!selectedReportId) return;

    try {
      await updateReportMutation.mutateAsync({
        reportId: selectedReportId,
        status: selectedAction,
        adminNotes: adminNotes || undefined,
      });
      setSelectedReportId(null);
      setAdminNotes("");
      toast.success(`Report ${selectedAction} successfully`);
      reportsQuery.refetch();
    } catch (error) {
      toast.error("Failed to update report");
    }
  };

  const moodData = moodTrendsQuery.data
    ? moodTrendsQuery.data.map((m) => ({
        date: new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: m.moodScore,
      }))
    : [];

  const moodCounts = moodData.reduce(
    (acc, m) => {
      acc[m.score] = (acc[m.score] || 0) + 1;
      return acc;
    },
    {} as Record<number, number>
  );

  const moodDistribution = [
    { name: "😢 Very Bad", count: moodCounts[1] || 0 },
    { name: "😞 Bad", count: moodCounts[2] || 0 },
    { name: "😐 Okay", count: moodCounts[3] || 0 },
    { name: "🙂 Good", count: moodCounts[4] || 0 },
    { name: "😄 Great", count: moodCounts[5] || 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost">← Back</Button>
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          </div>
          <div className="w-24"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <Tabs defaultValue="reports" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-card border border-border p-2 rounded-lg">
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>Reported Posts</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>Analytics</span>
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">Moderation Queue</h2>
              <p className="text-muted-foreground">
                Review and moderate reported posts to keep SafeSpeak a safe community.
              </p>
            </div>

            {reportsQuery.isLoading ? (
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
            ) : reportsQuery.data && reportsQuery.data.length > 0 ? (
              <div className="space-y-4">
                {reportsQuery.data.map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    onSelect={() => setSelectedReportId(report.id)}
                    isSelected={selectedReportId === report.id}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center border border-border">
                <CheckCircle className="w-12 h-12 text-accent mx-auto mb-4" />
                <p className="text-muted-foreground text-lg">
                  No reported posts. The community is looking good!
                </p>
              </Card>
            )}

            {/* Report Action Dialog */}
            {selectedReportId && (
              <Dialog open={true} onOpenChange={() => setSelectedReportId(null)}>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Moderate Report</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Select value={selectedAction} onValueChange={(value: any) => setSelectedAction(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reviewed">Mark as Reviewed</SelectItem>
                        <SelectItem value="dismissed">Dismiss Report</SelectItem>
                        <SelectItem value="removed">Remove Post</SelectItem>
                      </SelectContent>
                    </Select>
                    <Textarea
                      placeholder="Admin notes (optional)"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="resize-none min-h-20"
                    />
                    <div className="flex gap-3 justify-end">
                      <Button variant="outline" onClick={() => setSelectedReportId(null)}>
                        Cancel
                      </Button>
                      <Button
                        onClick={handleUpdateReport}
                        disabled={updateReportMutation.isPending}
                        className={
                          selectedAction === "removed"
                            ? "bg-destructive hover:bg-destructive/90"
                            : "bg-primary hover:bg-primary/90"
                        }
                      >
                        {updateReportMutation.isPending ? "Processing..." : "Apply Action"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-2">Platform Analytics</h2>
              <p className="text-muted-foreground">
                Monitor aggregate mood trends and platform health.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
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
                    No mood data available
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
                    No mood distribution data
                  </div>
                )}
              </Card>
            </div>

            {/* Platform Stats */}
            <Card className="p-6 border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Platform Statistics</h3>
              <div className="grid md:grid-cols-4 gap-4">
                <StatItem label="Pending Reports" value={reportsQuery.data?.length || 0} />
                <StatItem label="Total Check-ins" value={moodData.length} />
                <StatItem label="Avg Mood Score" value={(moodData.reduce((sum, m) => sum + m.score, 0) / moodData.length || 0).toFixed(1)} />
                <StatItem label="Most Common Mood" value={getMostCommonMood(moodDistribution)} />
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function ReportCard({
  report,
  onSelect,
  isSelected,
}: {
  report: any;
  onSelect: () => void;
  isSelected: boolean;
}) {
  const reasonMap: Record<string, string> = {
    inappropriate: "Inappropriate Content",
    spam: "Spam",
    harmful: "Harmful/Dangerous",
    off_topic: "Off-Topic",
    other: "Other",
  };
  const reasonLabel = reasonMap[report.reason] || report.reason;

  return (
    <Card
      className={`p-6 border cursor-pointer transition-colors ${
        isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-block px-2 py-1 text-xs font-medium bg-destructive/10 text-destructive rounded-full">
              {reasonLabel}
            </span>
            <span className="text-xs text-muted-foreground">
              Reported {new Date(report.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
      </div>

      <div className="bg-card/50 p-4 rounded-lg border border-border mb-4">
        <p className="text-sm text-foreground leading-relaxed">{report.post?.content}</p>
        <p className="text-xs text-muted-foreground mt-2">
          Posted by {report.post?.anonymousAlias} • Category: {report.post?.category}
        </p>
      </div>

      {report.description && (
        <div className="text-sm text-muted-foreground mb-4">
          <p className="font-medium text-foreground mb-1">Report Details:</p>
          <p>{report.description}</p>
        </div>
      )}

      <Button
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        className="w-full bg-primary hover:bg-primary/90"
      >
        Review & Moderate
      </Button>
    </Card>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 bg-card/50 rounded-lg border border-border">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function getMostCommonMood(distribution: any[]): string {
  const maxItem = distribution.reduce((prev, current) =>
    prev.count > current.count ? prev : current
  );
  return maxItem.name.split(" ")[0]; // Return just the emoji
}
