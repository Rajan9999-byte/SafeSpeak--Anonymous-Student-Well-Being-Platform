import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Phone, BookOpen, Lightbulb, Zap, Heart, Users, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

const RESOURCE_CATEGORIES = [
  { value: "hotline", label: "Hotlines", icon: Phone },
  { value: "app", label: "Apps", icon: Zap },
  { value: "article", label: "Articles", icon: BookOpen },
  { value: "exercise", label: "Exercise", icon: Heart },
  { value: "meditation", label: "Meditation", icon: Lightbulb },
  { value: "counseling", label: "Counseling", icon: Users },
];

export default function Resources() {
  const [selectedCategory, setSelectedCategory] = useState("hotline");
  const resourcesQuery = trpc.resources.list.useQuery({ category: selectedCategory });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-40">
        <div className="container max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost">← Back</Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Wellness Resources</h1>
          <div className="w-24"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Intro */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Support & Resources for Your Wellness
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            We've curated a collection of trusted mental health resources, hotlines, apps, and self-care tips to support your journey.
          </p>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-6 gap-2 bg-card border border-border p-2 rounded-lg">
            {RESOURCE_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.value}
                  value={category.value}
                  className="flex items-center gap-2 text-sm"
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{category.label}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* Resources Grid */}
          {RESOURCE_CATEGORIES.map((category) => (
            <TabsContent key={category.value} value={category.value} className="mt-8">
              {resourcesQuery.isLoading ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="p-6 animate-pulse">
                      <div className="h-4 w-24 bg-muted rounded mb-4"></div>
                      <div className="space-y-2">
                        <div className="h-3 w-full bg-muted rounded"></div>
                        <div className="h-3 w-5/6 bg-muted rounded"></div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : resourcesQuery.data && resourcesQuery.data.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {resourcesQuery.data.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center border border-border">
                  <p className="text-muted-foreground text-lg">
                    No resources available in this category yet.
                  </p>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Quick Tips Section */}
        <div className="mt-16 pt-12 border-t border-border">
          <h3 className="text-2xl font-bold text-foreground mb-8">Quick Wellness Tips</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <TipCard
              icon={<Heart className="w-6 h-6 text-red-500" />}
              title="Practice Self-Care"
              description="Take time for activities that bring you joy and relaxation. Whether it's reading, art, or spending time in nature, prioritize what makes you feel good."
            />
            <TipCard
              icon={<Users className="w-6 h-6 text-primary" />}
              title="Connect with Others"
              description="Share your feelings with trusted friends or family. You don't have to go through challenges alone. SafeSpeak is here to help you connect."
            />
            <TipCard
              icon={<Lightbulb className="w-6 h-6 text-yellow-500" />}
              title="Seek Professional Help"
              description="If you're struggling, reach out to a counselor or therapist. Professional support can make a real difference in your mental health journey."
            />
          </div>
        </div>

        {/* Crisis Support */}
        <div className="mt-12 bg-destructive/10 border border-destructive/30 rounded-xl p-8">
          <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
            <Phone className="w-6 h-6 text-destructive" />
            In Crisis? Get Help Now
          </h3>
          <p className="text-muted-foreground mb-6">
            If you're experiencing a mental health crisis or having thoughts of self-harm, please reach out to a crisis helpline immediately:
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-card p-4 rounded-lg border border-border">
              <p className="font-semibold text-foreground mb-2">National Suicide Prevention Lifeline</p>
              <p className="text-lg font-bold text-primary mb-2">988</p>
              <p className="text-sm text-muted-foreground">Available 24/7 • Free & Confidential</p>
            </div>
            <div className="bg-card p-4 rounded-lg border border-border">
              <p className="font-semibold text-foreground mb-2">Crisis Text Line</p>
              <p className="text-lg font-bold text-primary mb-2">Text HOME to 741741</p>
              <p className="text-sm text-muted-foreground">Available 24/7 • Free & Confidential</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourceCard({ resource }: { resource: any }) {
  return (
    <Card className="p-6 border border-border hover:border-primary/30 transition-colors flex flex-col">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-2xl flex-shrink-0">
          {resource.icon || "📚"}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-foreground">{resource.title}</h3>
          <p className="text-xs font-medium text-primary bg-primary/10 w-fit px-2 py-1 rounded mt-2">
            {resource.category.replace("_", " ").toUpperCase()}
          </p>
        </div>
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">
        {resource.description}
      </p>

      <div className="space-y-2 pt-4 border-t border-border">
        {resource.url && (
          <a href={resource.url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="w-full justify-between">
              Visit Website
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        )}
        {resource.phoneNumber && (
          <div className="flex items-center gap-2 text-foreground font-medium">
            <Phone className="w-4 h-4 text-primary" />
            <span>{resource.phoneNumber}</span>
          </div>
        )}
      </div>
    </Card>
  );
}

function TipCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="p-6 border border-border">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-lg text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </Card>
  );
}
