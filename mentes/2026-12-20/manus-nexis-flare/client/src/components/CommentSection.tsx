import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Star, ThumbsUp, ThumbsDown, MessageCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";

interface CommentSectionProps {
  pageSlug: string;
  pageTitle?: string;
}

export function CommentSection({ pageSlug, pageTitle }: CommentSectionProps) {
  const { user, isAuthenticated } = useAuth();
  const { t, language } = useLanguage();
  const [newCommentContent, setNewCommentContent] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [showCommentForm, setShowCommentForm] = useState(false);

  // Fetch comments for this page
  const { data: comments = [], isLoading: commentsLoading, refetch: refetchComments } = trpc.feed.getComments.useQuery({
    pageSlug,
  });

  // Create comment mutation
  const createCommentMutation = trpc.feed.createComment.useMutation({
    onSuccess: () => {
      setNewCommentContent("");
      setRating(null);
      setShowCommentForm(false);
      refetchComments();
      toast.success(language === "hu" ? "Hozzászólás elküldve!" : "Comment posted!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Rate guide mutation
  const rateGuideMutation = trpc.feed.rateGuide.useMutation({
    onSuccess: () => {
      toast.success(language === "hu" ? "Köszönjük az értékelésed!" : "Thank you for your rating!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Vote on comment mutation
  const voteCommentMutation = trpc.feed.voteComment.useMutation({
    onSuccess: () => {
      refetchComments();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSubmitComment = () => {
    if (!newCommentContent.trim()) {
      toast.error(language === "hu" ? "Írj be valamit!" : "Please write something!");
      return;
    }

    createCommentMutation.mutate({
      pageSlug,
      content: newCommentContent,
    });
  };

  const handleRateGuide = (ratingValue: number) => {
    setRating(ratingValue);
    rateGuideMutation.mutate({
      pageSlug,
      rating: ratingValue,
    });
  };

  const handleVoteComment = (commentId: number, voteType: "helpful" | "notHelpful") => {
    voteCommentMutation.mutate({
      commentId,
      voteType,
    });
  };

  return (
    <div className="space-y-6 mt-8">
      {/* Rating Section */}
      <Card className="p-6 bg-primary/5 border-primary/20">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Star className="w-5 h-5 text-primary" />
          {language === "hu" ? "Értékeld ezt az útmutatót" : "Rate this guide"}
        </h3>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleRateGuide(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(null)}
              className="transition-transform hover:scale-110"
              disabled={rateGuideMutation.isPending}
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  (hoveredRating ?? rating) && star <= (hoveredRating ?? rating ?? 0)
                    ? "fill-primary text-primary"
                    : "text-muted-foreground"
                }`}
              />
            </button>
          ))}
        </div>
        {rating && (
          <p className="text-sm text-muted-foreground mt-2">
            {language === "hu" ? `${rating} csillag` : `${rating} stars`}
          </p>
        )}
      </Card>

      {/* Comments Section */}
      <Card className="p-6 border-primary/20">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          {language === "hu" ? "Hozzászólások" : "Comments"}
          {comments.length > 0 && (
            <span className="ml-auto text-sm text-muted-foreground">
              {comments.length}
            </span>
          )}
        </h3>

        {/* Add Comment Form */}
        {isAuthenticated ? (
          <div className="space-y-4 mb-6">
            {!showCommentForm ? (
              <Button
                onClick={() => setShowCommentForm(true)}
                variant="outline"
                className="w-full"
              >
                {language === "hu" ? "Hozzászólás hozzáadása" : "Add a comment"}
              </Button>
            ) : (
              <div className="space-y-3 p-4 bg-background/50 rounded-lg border border-border">
                <Textarea
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  placeholder={language === "hu" ? "Írd meg a gondolataidat..." : "Share your thoughts..."}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleSubmitComment}
                    disabled={!newCommentContent.trim() || createCommentMutation.isPending}
                    className="flex-1"
                  >
                    {createCommentMutation.isPending
                      ? language === "hu"
                        ? "Küldés..."
                        : "Posting..."
                      : language === "hu"
                      ? "Hozzászólás"
                      : "Post"}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowCommentForm(false);
                      setNewCommentContent("");
                    }}
                    variant="outline"
                  >
                    {language === "hu" ? "Mégse" : "Cancel"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-lg mb-6">
            <p className="text-sm text-muted-foreground">
              {language === "hu"
                ? "Bejelentkezés szükséges a hozzászóláshoz"
                : "Sign in to comment"}
            </p>
          </div>
        )}

        {/* Comments List */}
        {commentsLoading ? (
          <div className="text-center py-8 text-muted-foreground">
            {language === "hu" ? "Hozzászólások betöltése..." : "Loading comments..."}
          </div>
        ) : comments.length > 0 ? (
          <div className="space-y-4">
            {comments.map((comment: any) => (
              <div
                key={comment.id}
                className="p-4 bg-background/50 border border-border rounded-lg hover:border-primary/40 transition-colors"
              >
                {/* Comment Header */}
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">
                      {comment.userName || (comment.userId ? `User #${comment.userId}` : "Anonymous")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(comment.createdAt).toLocaleDateString(language === "hu" ? "hu-HU" : "en-US")}
                    </p>
                  </div>
                  {comment.rating && (
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3 h-3 ${
                            i < comment.rating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Comment Content */}
                <p className="text-sm text-foreground mb-3 whitespace-pre-wrap">
                  {comment.content}
                </p>

                {/* Vote Buttons */}
                <div className="flex gap-2 text-xs">
                  <button
                    onClick={() => handleVoteComment(comment.id, "helpful")}
                    className="flex items-center gap-1 px-2 py-1 rounded hover:bg-primary/10 transition-colors text-muted-foreground hover:text-primary"
                    disabled={voteCommentMutation.isPending}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    {comment.helpfulCount || 0}
                  </button>
                  <button
                    onClick={() => handleVoteComment(comment.id, "notHelpful")}
                    className="flex items-center gap-1 px-2 py-1 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                    disabled={voteCommentMutation.isPending}
                  >
                    <ThumbsDown className="w-3 h-3" />
                    {comment.notHelpfulCount || 0}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">
              {language === "hu"
                ? "Még nincsenek hozzászólások. Légy az első! 🔥"
                : "No comments yet. Be the first! 🔥"}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
