import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Shield, Users, TrendingUp, Zap, Smile } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">
          <div className="h-12 w-48 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Dashboard />;
  }

  return <LandingPage />;
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-secondary/20">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Smile className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg text-foreground">SafeSpeak</span>
          </div>
          <a href={getLoginUrl()}>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Sign In
            </Button>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container max-w-6xl mx-auto px-4 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
                Your Safe Space to Be Heard
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                SafeSpeak is an anonymous platform where students can share their feelings, track their mood, and access mental wellness support—completely confidential, completely judgment-free.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <a href={getLoginUrl()}>
                <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
                  Get Started Free
                </Button>
              </a>
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Learn More
              </Button>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground pt-4">
              <Shield className="w-4 h-4 text-accent" />
              <span>100% anonymous. Your identity is always protected.</span>
            </div>
          </div>

          {/* Illustration Area */}
          <div className="hidden md:flex items-center justify-center">
            <div className="relative w-full aspect-square max-w-md">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl blur-3xl"></div>
              <div className="relative bg-card rounded-3xl p-8 border border-border shadow-lg">
                <div className="space-y-4">
                  <div className="h-3 w-24 bg-muted rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-2 w-full bg-muted rounded-full"></div>
                    <div className="h-2 w-5/6 bg-muted rounded-full"></div>
                  </div>
                  <div className="flex gap-2 pt-4">
                    <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
                      <Heart className="w-4 h-4 text-primary" />
                    </div>
                    <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-accent" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card/50 border-y border-border py-20">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Why Choose SafeSpeak?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Built specifically for students, with features designed to support your mental wellness journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Complete Anonymity"
              description="Share your thoughts without revealing your identity. Your real name and email are never visible to other users."
            />
            <FeatureCard
              icon={<Heart className="w-6 h-6" />}
              title="Mood Tracking"
              description="Log your daily mood with our simple emoji-based system. Track patterns and celebrate your progress over time."
            />
            <FeatureCard
              icon={<Users className="w-6 h-6" />}
              title="Supportive Community"
              description="Connect with peers, share experiences, and find comfort knowing you're not alone in your struggles."
            />
            <FeatureCard
              icon={<Zap className="w-6 h-6" />}
              title="Wellness Resources"
              description="Access curated mental health resources, hotlines, and self-care tips organized by category."
            />
            <FeatureCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Personal Dashboard"
              description="View your mood trends, activity summary, and personal posts all in one secure, private space."
            />
            <FeatureCard
              icon={<Smile className="w-6 h-6" />}
              title="Safe Environment"
              description="Our moderation team ensures the platform remains supportive and free from harmful content."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container max-w-6xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl border border-primary/20 p-12 text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to Find Your Safe Space?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already sharing, connecting, and growing on SafeSpeak.
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Start Your Journey Today
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 py-8">
        <div className="container max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>SafeSpeak © 2026 • Your mental wellness matters</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="p-6 border border-border hover:border-primary/30 transition-colors">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-lg text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </Card>
  );
}

function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Smile className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg text-foreground">SafeSpeak</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/feed">
              <Button variant="ghost">Community</Button>
            </Link>
            <Link href="/resources">
              <Button variant="ghost">Resources</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container max-w-6xl mx-auto px-4 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Welcome to SafeSpeak</h1>
          <p className="text-lg text-muted-foreground mb-8">
            Navigate using the menu above to explore the community, track your mood, or access wellness resources.
          </p>
          <div className="grid md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <Link href="/feed">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 py-6">
                <Users className="w-6 h-6" />
                <span>Community Feed</span>
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 py-6">
                <TrendingUp className="w-6 h-6" />
                <span>My Dashboard</span>
              </Button>
            </Link>
            <Link href="/resources">
              <Button variant="outline" className="w-full h-auto flex flex-col items-center gap-2 py-6">
                <Heart className="w-6 h-6" />
                <span>Wellness Resources</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
