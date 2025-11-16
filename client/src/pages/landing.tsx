import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { auth } from "@/lib/auth";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { NewsCard } from "@/components/news-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Article } from "@shared/schema";
import { ChevronRight, CheckCircle, Users, Zap, Shield } from "lucide-react";

export default function Landing() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    // If user is already authenticated, redirect them to the home/dashboard
    if (auth.isAuthenticated()) {
      setLocation('/');
    }
  }, []);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Fetch articles for display
  const { data: articlesData, isLoading: articlesLoading } = useQuery<{ articles: Article[] }>({
    queryKey: ['/api/articles'],
    queryFn: async () => {
      const response = await fetch('/api/articles?limit=12');
      return response.json();
    },
  });

  const articles = articlesData?.articles || [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-md border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                <i className="fas fa-shield-check text-white text-xl font-bold"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">SautiCheck</h1>
                <p className="text-xs text-cyan-300">Verified Civic News</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link href="/login">
                <Button 
                  variant="outline" 
                  className="border-slate-600 text-white hover:bg-slate-800 hover:text-cyan-300 transition-all duration-300"
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
                  <i className="fas fa-user-plus mr-2"></i>
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 sm:py-32 lg:py-40 px-4 sm:px-6 lg:px-8">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full mix-blend-screen filter blur-3xl opacity-50 animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 right-0 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>

        {/* Hero Content */}
        <div className="relative max-w-5xl mx-auto text-center z-10">
          <div className="inline-block mb-6 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/50">
            <p className="text-sm font-semibold text-cyan-300 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" />
              Trusted by 10,000+ Citizens
            </p>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="text-white">Stay Informed,</span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 text-transparent bg-clip-text animate-pulse">
              Stay Verified
            </span>
          </h1>

          <p className="text-xl sm:text-2xl text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Your trusted source for verified civic news, fact-checked information, and timely alerts. 
            Empower your voice with accurate information.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/register">
              <Button className="w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-8 rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 text-lg group">
                <span>Get Started Free</span>
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <a href="#articles" >
              <Button variant="outline" className="w-full sm:w-auto border-2 border-cyan-400 text-cyan-300 hover:bg-cyan-500/10 hover:text-cyan-200 font-bold py-3 px-8 rounded-lg transition-all duration-300 text-lg">
                <i className="fas fa-arrow-down mr-2"></i>
                Explore Articles
              </Button>
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 sm:gap-8 max-w-2xl mx-auto">
            <div className="p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-slate-700">
              <p className="text-3xl font-bold text-cyan-400">500+</p>
              <p className="text-sm text-slate-400 mt-1">Verified Articles</p>
            </div>
            <div className="p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-slate-700">
              <p className="text-3xl font-bold text-blue-400">98%</p>
              <p className="text-sm text-slate-400 mt-1">Accuracy Rate</p>
            </div>
            <div className="p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-slate-700">
              <p className="text-3xl font-bold text-purple-400">24/7</p>
              <p className="text-sm text-slate-400 mt-1">Live Updates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-700">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">Why Choose SautiCheck?</h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Empowering citizens with verified information
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Verified Information</h3>
              <p className="text-slate-400">
                Every article is fact-checked by our team of experts to ensure accuracy and reliability.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Real-time Alerts</h3>
              <p className="text-slate-400">
                Get instant notifications about breaking civic news and important updates relevant to you.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Community Driven</h3>
              <p className="text-slate-400">
                Join thousands of citizens engaged in meaningful discussions about civic issues.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Articles Section */}
      <section id="articles" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-700">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-16">
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-2">
                <i className="fas fa-newspaper text-cyan-400 mr-3"></i>
                Featured Articles
              </h2>
              <p className="text-slate-400 text-lg">Latest verified civic news and analysis</p>
            </div>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold shadow-lg">
                View All <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {/* Loading State */}
          {articlesLoading && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-72 w-full rounded-2xl bg-slate-800" />
              ))}
            </div>
          )}

          {/* Articles Grid */}
          {!articlesLoading && articles.length > 0 && (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {articles.slice(0, 12).map((article, index) => (
                  <div
                    key={article.id}
                    onMouseEnter={() => setHoverIndex(index)}
                    onMouseLeave={() => setHoverIndex(null)}
                    className="group h-full"
                  >
                    <NewsCard article={article} variant="regular" />
                  </div>
                ))}
              </div>

              {/* View More Button */}
              <div className="text-center">
                <Link href="/register">
                  <Button 
                    className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:from-cyan-600 hover:via-blue-600 hover:to-purple-700 text-white font-bold py-4 px-12 rounded-lg text-lg shadow-xl hover:shadow-2xl transition-all duration-300"
                  >
                    <i className="fas fa-arrow-down mr-2"></i>
                    Load More Articles
                    <i className="fas fa-arrow-down ml-2"></i>
                  </Button>
                </Link>
              </div>
            </>
          )}

          {!articlesLoading && articles.length === 0 && (
            <div className="text-center py-16">
              <i className="fas fa-inbox text-slate-500 text-6xl mb-4 block"></i>
              <p className="text-slate-400 text-lg">No articles available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-700">
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-cyan-600 to-blue-700 p-12 sm:p-16">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,.2)_25%,rgba(255,255,255,.2)_50%,transparent_50%,transparent_75%,rgba(255,255,255,.2)_75%,rgba(255,255,255,.2))] bg-[length:40px_40px]"></div>
            </div>

            <div className="relative z-10 text-center">
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                Ready to Stay Informed?
              </h2>
              <p className="text-lg text-cyan-100 mb-8 max-w-2xl mx-auto">
                Join thousands of citizens who are already using SautiCheck to access verified civic news and participate in meaningful conversations.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register">
                  <Button className="w-full sm:w-auto bg-white text-blue-600 hover:bg-slate-100 font-bold py-3 px-8 rounded-lg transition-all duration-300 text-lg">
                    <i className="fas fa-rocket mr-2"></i>
                    Get Started Now
                  </Button>
                </Link>
                <Link href="/login">
                  <Button 
                    variant="outline" 
                    className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/10 font-bold py-3 px-8 rounded-lg transition-all duration-300 text-lg"
                  >
                    <i className="fas fa-sign-in-alt mr-2"></i>
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-700 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
                  <i className="fas fa-shield-check text-white font-bold"></i>
                </div>
                <h3 className="text-lg font-bold text-white">SautiCheck</h3>
              </div>
              <p className="text-slate-400 text-sm">Empowering citizens with verified information.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-cyan-400 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">How It Works</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Features</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Code of Conduct</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-8 text-center text-slate-400 text-sm">
            <p>&copy; 2024 SautiCheck. All rights reserved. | Empowering civic engagement through verified information.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
