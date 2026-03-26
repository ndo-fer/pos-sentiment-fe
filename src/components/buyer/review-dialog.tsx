"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { analyzeSentiment } from "@/lib/sentiment";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Star } from "lucide-react";
import { useRouter } from "next/navigation";

interface ReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productId: string;
  productName: string;
  transactionId: string;
  buyerId: string;
}

export function ReviewDialog({
  open,
  onOpenChange,
  productId,
  productName,
  transactionId,
  buyerId,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Mohon berikan rating");
      return;
    }
    if (!comment.trim()) {
      toast.error("Mohon tulis ulasan");
      return;
    }

    setIsSubmitting(true);
    try {
      // Call IndoBERT API for sentiment analysis
      const sentimentResult = await analyzeSentiment(comment);

      // Insert review with sentiment
      const { error } = await supabase.from("reviews").insert({
        product_id: productId,
        buyer_id: buyerId,
        transaction_id: transactionId,
        rating,
        comment: comment.trim(),
        sentiment: sentimentResult.sentiment,
        sentiment_score: sentimentResult.confidence,
      });

      if (error) throw error;

      toast.success("Ulasan berhasil dikirim!");
      onOpenChange(false);
      setRating(0);
      setComment("");
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        `Gagal mengirim ulasan: ${
          error instanceof Error ? error.message : "Terjadi kesalahan"
        }`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tulis Ulasan</DialogTitle>
          <DialogDescription>
            Berikan ulasan untuk <span className="font-medium">{productName}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Star Rating */}
          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= (hoverRating || rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="review-comment">Ulasan</Label>
            <Textarea
              id="review-comment"
              placeholder="Tulis ulasan Anda tentang produk ini..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="resize-none"
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Kirim Ulasan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
