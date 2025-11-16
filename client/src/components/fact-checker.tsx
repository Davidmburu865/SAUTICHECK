import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { auth } from "@/lib/auth";
import { FactCheckRequest } from "@shared/schema";
import { FormattedExplanation } from "@/components/formatted-explanation";

interface FactCheckResult {
  result: string;
  confidence: number;
  explanation: string;
  text: string;
  title?: string;
  keywords?: string[];
  sources_recommended?: string[];
}

export function FactChecker() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<FactCheckResult | null>(null);
  const { toast } = useToast();

  const factCheckMutation = useMutation({
    mutationFn: async (data: FactCheckRequest) => {
      const response = await apiRequest("POST", "/api/fact-check", data);
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data.factCheck);
      toast({
        title: "Fact check completed",
        description: "Your text has been analyzed for accuracy.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Fact check failed",
        description: error.message || "Failed to analyze the text",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      toast({
        title: "Text required",
        description: "Please enter some text to fact-check",
        variant: "destructive",
      });
      return;
    }

    if (!auth.isAuthenticated()) {
      toast({
        title: "Login required",
        description: "Please login to use the fact checker",
        variant: "destructive",
      });
      return;
    }

    factCheckMutation.mutate({ text });
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'true': return 'bg-accent text-accent-foreground';
      case 'false': return 'bg-destructive text-destructive-foreground';
      case 'partly-true': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getResultText = (result: string) => {
    switch (result) {
      case 'true': return 'Likely True';
      case 'false': return 'Likely False';
      case 'partly-true': return 'Partly True';
      default: return 'Unverified';
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center">
          <i className="fas fa-shield-alt text-accent mr-2"></i>
          AI Fact Checker
        </CardTitle>
        <CardDescription>
          Enter news, claims, or statements to verify their accuracy using AI analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              placeholder="Paste news article, claim, or statement to verify..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="min-h-[120px]"
              data-testid="textarea-fact-check"
            />
          </div>
          <Button 
            type="submit" 
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
            disabled={factCheckMutation.isPending}
            data-testid="button-fact-check-submit"
          >
            {factCheckMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Analyzing...
              </>
            ) : (
              <>
                <i className="fas fa-search mr-2"></i>
                Verify Claim
              </>
            )}
          </Button>
        </form>

        {result && (
          <div className="mt-8 space-y-6">
            {/* Header with Title and Result Badge */}
            <div className="border-b-2 border-accent pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-50 mb-2">
                    {result.title || 'Fact-Check Result'}
                  </h3>
                  <p className="text-sm text-muted-foreground italic">{result.text}</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <Badge className={`${getResultColor(result.result)} text-lg px-4 py-2 font-bold`} data-testid="badge-fact-check-result">
                    {getResultText(result.result).toUpperCase()}
                  </Badge>
                </div>
              </div>
            </div>
            
            {/* Confidence Score */}
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg p-4 border-2 border-purple-200 dark:border-purple-800">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-gray-900 dark:text-gray-50">📊 Confidence Level</span>
                <span className="text-3xl font-bold text-accent" data-testid="text-confidence-score">
                  {result.confidence}%
                </span>
              </div>
              <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-accent to-accent/70 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${result.confidence}%` }}
                ></div>
              </div>
            </div>

            {/* Detailed Analysis */}
            <div className="space-y-3">
              <h4 className="font-bold text-lg text-gray-900 dark:text-gray-50 mb-3">📋 Detailed Analysis</h4>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 rounded-lg p-5 border-2 border-blue-300 dark:border-blue-700 shadow-sm">
                <FormattedExplanation text={result.explanation} />
              </div>
            </div>

            {/* Keywords */}
            {result.keywords && result.keywords.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-bold text-gray-900 dark:text-gray-50">🏷️ Key Topics</h4>
                <div className="flex flex-wrap gap-2">
                  {result.keywords.map((keyword, i) => (
                    <Badge key={i} variant="outline" className="px-3 py-1 font-semibold bg-white dark:bg-gray-800">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Sources */}
            {result.sources_recommended && result.sources_recommended.length > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg p-4 border-2 border-green-300 dark:border-green-700">
                <h4 className="font-bold text-sm mb-3 text-green-900 dark:text-green-100">📚 Recommended Sources</h4>
                <ul className="text-sm text-green-900 dark:text-green-100 space-y-2">
                  {result.sources_recommended.map((source, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-lg leading-none">✓</span>
                      <span className="font-medium">{source}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Disclaimer */}
            <div className="text-xs text-muted-foreground bg-yellow-50 dark:bg-yellow-950 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
              <p className="font-semibold mb-1">⚠️ Disclaimer:</p>
              <p>This analysis is generated by Groq AI and should be used as a starting point for fact-checking. Always verify important information with authoritative sources.</p>
              <p className="mt-2">✨ Powered by Groq's Llama 3.1 model for fast, accurate fact-checking</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
