import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { NewsCard } from "@/components/news-card";
import { CivicAlert } from "@/components/civic-alert";
import { FactChecker } from "@/components/fact-checker";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Article, CivicAlert as CivicAlertType, User } from "@shared/schema";
import { auth } from "@/lib/auth";

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const user = auth.getUser();

  const { data: userData } = useQuery<{ user: User }>({
    queryKey: ['/api/auth/me'],
    queryFn: async () => {
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${auth.getToken()}`
        }
      });
      return response.json();
    },
    enabled: !!auth.isAuthenticated(),
  });

  const { data: articlesData, isLoading: articlesLoading } = useQuery<{ articles: Article[] }>({
    queryKey: ['/api/articles', selectedCategory || 'all'],
    queryFn: async () => {
      const params = selectedCategory && selectedCategory !== 'all' ? `?category=${selectedCategory}` : '';
      const response = await fetch(`/api/articles${params}`);
      return response.json();
    },
  });

  const { data: alertsData, isLoading: alertsLoading } = useQuery<{ alerts: CivicAlertType[] }>({
    queryKey: ['/api/civic-alerts'],
    queryFn: async () => {
      const response = await fetch('/api/civic-alerts?limit=3');
      return response.json();
    },
  });

  const articles = articlesData?.articles || [];
  const alerts = alertsData?.alerts || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section - Modern Gradient */}
      <section className="relative overflow-hidden">
        <div className="gradient-bg py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="mb-4 inline-block">
              <span className="badge-accent inline-block mb-4">
                <i className="fas fa-shield-check mr-2"></i>
                Verified Information
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              Stay Informed, <br />
              <span className="bg-gradient-to-r from-accent via-yellow-300 to-yellow-200 text-transparent bg-clip-text">
                Stay Engaged
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Your trusted source for verified civic news, fact-checking, and timely alerts
            </p>
          </div>
        </div>

        {/* Fact Check Widget - Positioned Lower */}
        <div className="max-w-4xl mx-auto -translate-y-12 px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="glass-effect backdrop-blur-xl rounded-2xl p-8 shadow-2xl">
            <FactChecker />
          </div>
        </div>
      </section>

      {/* User Stats Dashboard */}
      {auth.isAuthenticated() && userData?.user && (
        <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5">
          <div className="max-w-4xl mx-auto">
            {/* User Header */}
            <div className="mb-8 pb-6 border-b-2 border-primary/20">
              <h2 className="text-3xl sm:text-4xl font-bold mb-2">
                <i className="fas fa-user-circle text-primary mr-3"></i>
                {userData.user.firstName} {userData.user.lastName}
              </h2>
              <p className="text-lg text-muted-foreground flex items-center gap-2">
                <i className="fas fa-map-marker-alt text-accent"></i>
                {userData.user.location || 'Kenya'}
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Articles Read */}
              <div className="group bg-white dark:bg-card rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border-2 border-primary/20 hover:border-primary/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                    <i className="fas fa-newspaper text-white text-xl"></i>
                  </div>
                  <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
                    Articles
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mb-2">Articles Read</p>
                <p className="text-4xl sm:text-5xl font-bold text-primary">
                  {userData.user.articlesRead || 0}
                </p>
              </div>

              {/* Fact Checks */}
              <div className="group bg-white dark:bg-card rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border-2 border-secondary/20 hover:border-secondary/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-secondary to-secondary/60 flex items-center justify-center">
                    <i className="fas fa-check-circle text-white text-xl"></i>
                  </div>
                  <span className="text-xs font-bold bg-secondary/10 text-secondary px-3 py-1 rounded-full">
                    Verified
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mb-2">Fact Checks</p>
                <p className="text-4xl sm:text-5xl font-bold text-secondary">
                  {userData.user.factsChecked || 0}
                </p>
              </div>

              {/* Bookmarks */}
              <div className="group bg-white dark:bg-card rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border-2 border-accent/20 hover:border-accent/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-yellow-400 flex items-center justify-center">
                    <i className="fas fa-bookmark text-accent-foreground text-xl"></i>
                  </div>
                  <span className="text-xs font-bold bg-accent/10 text-accent-foreground px-3 py-1 rounded-full">
                    Saved
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mb-2">Bookmarks</p>
                <p className="text-4xl sm:text-5xl font-bold text-accent">
                  {userData.user.bookmarksCount || 0}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 pt-6 border-t-2 border-primary/20 grid md:grid-cols-3 gap-4">
              <Button 
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-2 rounded-lg transition-all"
                data-testid="button-view-articles"
              >
                <i className="fas fa-arrow-right mr-2"></i>
                Browse Articles
              </Button>
              <Button 
                className="w-full bg-secondary hover:bg-secondary/90 text-white font-semibold py-2 rounded-lg transition-all"
                data-testid="button-fact-check"
              >
                <i className="fas fa-search mr-2"></i>
                Verify Now
              </Button>
              <Button 
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-2 rounded-lg transition-all"
                data-testid="button-view-bookmarks"
              >
                <i className="fas fa-bookmark mr-2"></i>
                My Bookmarks
              </Button>
              <Link href="/upload-article" className="w-full">
                <Button 
                  className="w-full bg-primary/90 hover:bg-primary/90 text-white font-semibold py-2 rounded-lg transition-all"
                  data-testid="button-upload-article"
                >
                  Submit Article
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* News Feed Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-2">
                <i className="fas fa-newspaper text-primary mr-3"></i>
                Latest Civic News
              </h2>
              <div className="section-divider w-20 mt-2"></div>
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48 rounded-lg border-2 border-border" data-testid="select-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Politics">Politics</SelectItem>
                <SelectItem value="Economy">Economy</SelectItem>
                <SelectItem value="Education">Education</SelectItem>
                <SelectItem value="Health">Health</SelectItem>
                <SelectItem value="Infrastructure">Infrastructure</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Articles Loading State */}
          {articlesLoading && (
            <div className="space-y-6">
              <Skeleton className="h-80 w-full rounded-xl" />
              <div className="grid md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-64 w-full rounded-xl" />
                ))}
              </div>
            </div>
          )}

          {/* Articles */}
          {!articlesLoading && articles.length > 0 && (
            <>
              {/* Featured Article */}
              <div className="mb-10">
                <NewsCard article={articles[0]} variant="featured" />
              </div>

              {/* Regular Articles Grid */}
              <div className="grid md:grid-cols-2 gap-6 mb-10">
                {articles.slice(1).map((article) => (
                  <NewsCard key={article.id} article={article} variant="regular" />
                ))}
              </div>

              {/* Load More */}
              <div className="text-center">
                <Button 
                  className="bg-gradient-to-r from-primary to-secondary text-white hover:shadow-lg px-8 py-3 rounded-lg font-semibold text-lg" 
                  data-testid="button-load-more"
                >
                  <i className="fas fa-arrow-down mr-2"></i>
                  Load More Articles
                </Button>
              </div>
            </>
          )}

          {!articlesLoading && articles.length === 0 && (
            <div className="text-center py-16">
              <i className="fas fa-inbox text-muted-foreground text-6xl mb-4 block"></i>
              <p className="text-muted-foreground text-lg">No articles found for the selected category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Civic Alerts Section - Distinct Background */}
      <section className="relative py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-primary/5 to-secondary/5 dark:from-primary/10 dark:to-secondary/10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold">
                <i className="fas fa-bell text-primary mr-3"></i>
                Civic Alerts
              </h2>
              <div className="section-divider w-20 mt-2"></div>
            </div>
            <Button 
              variant="outline" 
              className="border-2 border-primary text-primary hover:bg-primary/10 font-semibold rounded-lg px-6 py-2"
              data-testid="button-view-all-alerts"
            >
              View All <i className="fas fa-arrow-right ml-2"></i>
            </Button>
          </div>

          {alertsLoading && (
            <div className="grid md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-40 w-full rounded-xl" />
              ))}
            </div>
          )}

          {!alertsLoading && (
            <div className="grid md:grid-cols-3 gap-6">
              {alerts.map((alert) => (
                <CivicAlert key={alert.id} alert={alert} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Divider */}
      <div className="h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-20"></div>

    </div>
  );
}
