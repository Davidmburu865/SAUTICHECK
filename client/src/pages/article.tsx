import { useEffect } from "react";
import { auth } from "@/lib/auth";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { NewsCard } from "@/components/news-card";
import { Button } from "@/components/ui/button";
import { bookmarks } from "@/lib/bookmarks";
import { Article } from "@shared/schema";

export default function ArticlePage() {
  const params = useParams();
  const id = (params as any)?.id;

  const { data, isLoading } = useQuery({
    queryKey: [`/api/articles/${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/articles/${id}`, { headers: auth.getAuthHeaders() });
      return res.json();
    },
    enabled: !!id,
  });

  const article: Article | undefined = data?.article;

  useEffect(() => {
    const track = async () => {
      if (!id) return;
      try {
        await fetch(`/api/articles/${id}/view`, {
          method: 'POST',
          headers: auth.getAuthHeaders(),
        });
      } catch (e) {
        // ignore
      }
    };
    track();
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto py-8">
      {isLoading && <div>Loading article...</div>}

      {!isLoading && !article && (
        <div className="text-center py-16">
          <p className="text-muted-foreground text-lg">Article not found or not published yet.</p>
        </div>
      )}

      {!isLoading && article && (
        <article className="prose prose-lg">
          <h1>{article.title}</h1>
          <p className="text-sm text-muted-foreground">{article.source} • {new Date(article.publishedAt).toLocaleString()}</p>
          {article.imageCredit && (
            <p className="text-xs text-muted-foreground mt-1">{article.imageCredit}</p>
          )}
          <p>{article.excerpt}</p>
          <hr />
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
          <div className="mt-6">
            <Button onClick={() => bookmarks.toggle(article)}>
              <i className="fas fa-bookmark mr-2"></i>
              {bookmarks.isBookmarked(article.id) ? 'Remove Bookmark' : 'Bookmark'}
            </Button>
          </div>
        </article>
      )}
    </div>
  );
}
