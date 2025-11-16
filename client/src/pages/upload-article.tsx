import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertArticleSchema, type InsertArticle } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/auth";
import { z } from "zod";

const formSchema = insertArticleSchema.omit({ verified: true }).extend({
  category: z.string().min(1),
  title: z.string().min(5),
  excerpt: z.string().min(10),
  content: z.string().min(50),
  imageCredit: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function UploadArticlePage() {
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      category: "Politics",
      source: "",
      author: auth.getUser()?.username || "",
      imageUrl: "",
      imageCredit: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const resp = await apiRequest("POST", "/api/articles/submit", data);
      return resp.json();
    },
    onSuccess: () => {
      toast({ title: "Article submitted", description: "Your article has been submitted for review" });
      form.reset();
    },
    onError: (err: any) => {
      toast({ title: "Submission failed", description: err?.message || "Failed to submit article", variant: "destructive" });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async (prompt: { prompt: string, category?: string }) => {
      const resp = await apiRequest('POST', '/api/articles/draft', prompt);
      return resp.json();
    },
    onSuccess: (data: any) => {
      const draft = data.draft;
      form.setValue('title', draft.title || '');
      form.setValue('excerpt', draft.excerpt || '');
      form.setValue('content', draft.content || '');
      form.setValue('category', draft.category || 'Politics');
      form.setValue('source', draft.source || 'User submission (AI-assisted)');
      if (draft.imageUrl) form.setValue('imageUrl', draft.imageUrl);
      if (draft.imageCredit) form.setValue('imageCredit', draft.imageCredit);
      setDraftCreditLink(draft.imageCreditUrl || '');
      toast({ title: 'Draft generated', description: 'The form has been populated with the AI draft.' });
    },
    onError: (err: any) => {
      toast({ title: 'AI failed', description: err?.message || 'Failed to generate draft', variant: 'destructive' });
    }
  });

  const [aiPrompt, setAiPrompt] = useState("");
  const [draftCreditLink, setDraftCreditLink] = useState("");

  return (
    <div className="max-w-3xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-4">Upload Article</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((data) => mutation.mutate(data as any))} className="space-y-4">
          <FormField control={form.control} name="title" render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter article title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="excerpt" render={({ field }) => (
            <FormItem>
              <FormLabel>Excerpt</FormLabel>
              <FormControl>
                <Textarea placeholder="Short summary" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="content" render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <Textarea className="min-h-[200px]" placeholder="Full article content" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={(v) => field.onChange(v)} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Politics">Politics</SelectItem>
                    <SelectItem value="Economy">Economy</SelectItem>
                    <SelectItem value="Education">Education</SelectItem>
                    <SelectItem value="Health">Health</SelectItem>
                    <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />

            <FormField control={form.control} name="source" render={({ field }) => (
              <FormItem>
                <FormLabel>Source</FormLabel>
                <FormControl>
                  <Input placeholder="Source (e.g., personal experience or news site)" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </div>
          <FormField control={form.control} name="imageUrl" render={({ field }) => (
            <FormItem>
              <FormLabel>Image</FormLabel>
              <div className="flex items-center gap-3">
                <FormControl>
                    <Input placeholder="Image URL or upload" {...field} data-testid="input-article-image" />
                </FormControl>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append('image', file);

                    try {
                      const res = await fetch('/api/articles/upload-image', {
                        method: 'POST',
                        body: fd,
                        headers: auth.getAuthHeaders(),
                      });
                      const json = await res.json();
                      if (res.ok) {
                        form.setValue('imageUrl', json.url);
                        // If server returns a credit, set imageCredit
                        if (json.credit) form.setValue('imageCredit', json.credit);
                        toast({ title: 'Image uploaded', description: 'Image ready and added to the draft' });
                      } else {
                        toast({ title: 'Upload failed', description: json.message || 'File upload failed', variant: 'destructive' });
                      }
                    } catch (err: any) {
                      toast({ title: 'Upload error', description: err?.message || 'Failed to upload', variant: 'destructive' });
                    }
                  }}
                />
              </div>
              <FormMessage />
            </FormItem>
          )} />

          <FormField control={form.control} name="imageCredit" render={({ field: creditField }) => (
            <FormItem>
              <FormLabel>Image Credit</FormLabel>
              <FormControl>
                <Input placeholder="Photo credit (e.g., Photographer / Unsplash)" {...creditField} data-testid="input-image-credit" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />
          {draftCreditLink && (
            <p className="text-xs text-muted-foreground"><a href={draftCreditLink} target="_blank" rel="noreferrer">View unsplash photographer</a></p>
          )}
          
          <div className="flex items-center gap-3">
            <Input placeholder="Short prompt for AI to draft content" value={form.getValues('title').substring(0, 120)} onChange={() => {}} disabled className="hidden" />
            <Input
              placeholder="Describe what the article should be about (AI will draft)"
              value={aiPrompt}
              onChange={(e) => setAiPrompt((e.target as HTMLInputElement).value)}
              data-testid="input-ai-prompt"
            />
            <Button
              onClick={() => {
                generateMutation.mutate({ prompt: aiPrompt, category: form.getValues('category') });
              }}
            >
              Generate Draft
            </Button>
          </div>

          <div className="flex items-center justify-end">
            <Button type="submit" variant="primary">Submit for review</Button>
          </div>
        </form>
      </Form>
    </div>
  );
}