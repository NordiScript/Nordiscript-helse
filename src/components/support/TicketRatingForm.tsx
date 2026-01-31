import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TicketRatingFormProps {
  ticketId: string;
  ticketNumber: string;
  existingRating?: number | null;
  existingComment?: string | null;
  onRatingSubmitted?: () => void;
}

export function TicketRatingForm({
  ticketId,
  ticketNumber,
  existingRating,
  existingComment,
  onRatingSubmitted,
}: TicketRatingFormProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState<number>(existingRating || 0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState<string>(existingComment || "");
  const [hasSubmitted, setHasSubmitted] = useState(!!existingRating);

  const submitRatingMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("support_tickets")
        .update({
          rating,
          rating_comment: comment.trim() || null,
          rated_at: new Date().toISOString(),
        })
        .eq("id", ticketId);

      if (error) throw error;
    },
    onSuccess: () => {
      setHasSubmitted(true);
      toast.success(t("support.rating.thankYouFeedback"), {
        description: t("support.rating.feedbackHelps"),
      });
      queryClient.invalidateQueries({ queryKey: ["user-support-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      onRatingSubmitted?.();
    },
    onError: () => {
      toast.error(t("support.rating.couldNotSubmit"), {
        description: t("support.tryAgainLater"),
      });
    },
  });

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error(t("support.rating.selectRating"));
      return;
    }
    submitRatingMutation.mutate();
  };

  const displayRating = hoveredRating || rating;

  const getRatingLabel = (value: number) => {
    if (value >= 1 && value <= 5) {
      return t(`support.rating.labels.${value}`);
    }
    return t("support.rating.labels.default");
  };

  if (hasSubmitted && existingRating) {
    return (
      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            {t("support.rating.thankYou")}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={cn(
                "h-5 w-5",
                star <= (existingRating || 0)
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/30"
              )}
            />
          ))}
          <span className="text-sm text-muted-foreground ml-2">
            {getRatingLabel(existingRating || 0)}
          </span>
        </div>
        {existingComment && (
          <p className="mt-2 text-sm text-muted-foreground italic">
            "{existingComment}"
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg border border-primary/20">
      <h4 className="font-medium mb-1">{t("support.rating.title")}</h4>
      <p className="text-sm text-muted-foreground mb-4">
        {t("support.rating.description")}
      </p>

      {/* Star rating */}
      <div className="flex flex-col items-center gap-2 mb-4">
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="p-1 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded"
            >
              <Star
                className={cn(
                  "h-8 w-8 transition-colors",
                  star <= displayRating
                    ? "fill-amber-400 text-amber-400"
                    : "text-muted-foreground/40 hover:text-amber-300"
                )}
              />
            </button>
          ))}
        </div>
        <span
          className={cn(
            "text-sm font-medium transition-colors",
            displayRating > 0 ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {getRatingLabel(displayRating)}
        </span>
      </div>

      {/* Optional comment */}
      <div className="space-y-2 mb-4">
        <Textarea
          placeholder={t("support.rating.commentPlaceholder")}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="min-h-[80px] resize-none"
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground text-right">
          {comment.length}/500 {t("support.rating.characters")}
        </p>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={rating === 0 || submitRatingMutation.isPending}
        className="w-full gap-2"
      >
        {submitRatingMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Star className="h-4 w-4" />
        )}
        {t("support.rating.submitRating")}
      </Button>
    </div>
  );
}
