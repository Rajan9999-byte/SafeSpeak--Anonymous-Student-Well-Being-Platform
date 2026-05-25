import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

export function TrendingSidebar() {
  const tagsQuery = trpc.trending.tags.useQuery({ limit: 8 });
  const postsQuery = trpc.trending.posts.useQuery({ limit: 5 });

  return (
    <div className="space-y-6">
      {/* Trending Tags */}
      <Card className="p-6 border border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Trending Topics</h3>
          <span className="text-xs text-muted-foreground ml-auto">Last 24h</span>
        </div>

        {tagsQuery.isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-8 bg-muted rounded-full animate-pulse" />
            ))}
          </div>
        ) : tagsQuery.data && tagsQuery.data.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tagsQuery.data.map((tag, idx) => (
              <Badge
                key={tag.category}
                variant="secondary"
                className="cursor-pointer hover:bg-primary/20 transition-colors text-xs px-3 py-1.5"
              >
                <span className="text-muted-foreground mr-1">#{tag.category}</span>
                <span className="font-semibold text-foreground">{tag.count}</span>
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No trending topics yet</p>
        )}
      </Card>

      {/* Trending Posts */}
      <Card className="p-6 border border-border bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h3 className="font-semibold text-foreground">Most Reacted</h3>
          <span className="text-xs text-muted-foreground ml-auto">Last 24h</span>
        </div>

        {postsQuery.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-3 w-full bg-muted rounded animate-pulse" />
                <div className="h-2 w-2/3 bg-muted rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : postsQuery.data && postsQuery.data.length > 0 ? (
          <div className="space-y-3">
            {postsQuery.data.map((post, idx) => (
              <Link key={post.id} href={`/feed?highlight=${post.id}`}>
                <div className="p-3 rounded-lg bg-card border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-colors cursor-pointer group">
                  <div className="flex items-start gap-2 mb-2">
                    <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                      #{idx + 1}
                    </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {post.upvotes} ❤️
                  </span>
                  </div>
                  <p className="text-xs text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {post.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {post.anonymousAlias} • {post.category}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No trending posts yet</p>
        )}
      </Card>

      {/* Info Card */}
      <Card className="p-4 border border-border bg-accent/5">
        <p className="text-xs text-muted-foreground leading-relaxed">
          💡 <strong>Trending</strong> shows the most-discussed topics and most-reacted posts from the last 24 hours,
          helping you discover what the community is talking about.
        </p>
      </Card>
    </div>
  );
}
