"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReviewDialog } from "@/components/buyer/review-dialog";
import { Star, CheckCircle } from "lucide-react";

interface OrderItemReviewProps {
  productId: string;
  productName: string;
  transactionId: string;
  buyerId: string;
  isReviewed: boolean;
}

export function OrderItemReview({
  productId,
  productName,
  transactionId,
  buyerId,
  isReviewed,
}: OrderItemReviewProps) {
  const [open, setOpen] = useState(false);

  if (isReviewed) {
    return (
      <div className="mt-2">
        <Badge variant="outline" className="gap-1 text-xs">
          <CheckCircle className="h-3 w-3" />
          Sudah diulas
        </Badge>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5 text-xs"
        onClick={() => setOpen(true)}
      >
        <Star className="h-3.5 w-3.5" />
        Tulis Ulasan
      </Button>

      <ReviewDialog
        open={open}
        onOpenChange={setOpen}
        productId={productId}
        productName={productName}
        transactionId={transactionId}
        buyerId={buyerId}
      />
    </div>
  );
}
