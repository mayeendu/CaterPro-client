"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

const WORDS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Shown on a completed, paid booking until the customer has reviewed it.
export function ReviewForm({ bookingId, packageName }: { bookingId: string; packageName: string }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = useMutation({
    mutationFn: () => api(`/api/reviews`, { method: "POST", body: JSON.stringify({ bookingId, rating, comment }) }),
    onSuccess: () => {
      toast.success("Thanks for your review");
      queryClient.invalidateQueries({ queryKey: ["bookings", "detail", bookingId] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: (e) => setError(errorMessage(e, "Your review couldn't be saved")),
  });

  const shown = hover || rating;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!rating) return setError("Pick a rating from 1 to 5");
        if (comment.trim().length < 10) return setError("Tell us a little more (at least 10 characters)");
        setError(null);
        submit.mutate();
      }}
      className="space-y-4"
    >
      <p className="text-sm text-ink/80">How was the food and service for {packageName}? Your review appears on the package page.</p>
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-1 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded p-0.5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span className="sr-only">
                {n} {n === 1 ? "star" : "stars"}, {WORDS[n]}
              </span>
              <Star aria-hidden="true" className={cn("size-7 transition-colors", n <= shown ? "fill-brass text-brass" : "text-brass/40")} />
            </label>
          ))}
          <span className="ml-2 text-sm text-muted-foreground" aria-hidden="true">
            {WORDS[shown]}
          </span>
        </div>
      </fieldset>
      <div className="space-y-1.5">
        <label htmlFor="review-comment" className="text-sm font-medium">
          Your review
        </label>
        <Textarea
          id="review-comment"
          rows={4}
          maxLength={600}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="min-h-28 bg-white"
          placeholder="What did your guests enjoy? Was everything on time?"
        />
        <p className="text-right text-xs text-muted-foreground">{comment.trim().length}/600</p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="h-10 px-5" disabled={submit.isPending}>
        {submit.isPending ? "Posting…" : "Post review"}
      </Button>
    </form>
  );
}
