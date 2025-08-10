interface EventPost {
  id: string;
  content: string | null;
  timestamp?: string;
  extracted_at: string | null;
  type: "supply" | "demand" | "other" | null;
  price: number | null;
  transaction_method: string | null;
  ticket_details: string | null;
  event_name: string | null;
  is_completed: boolean | null;
  confidence: number | null;
  created_at?: string;
  author_username?: string | null;
  author_avatar_url?: string | null;
  post_url: string | null;
}

export default EventPost;
