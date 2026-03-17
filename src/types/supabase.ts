/**
 * Supabase table types – match web app schema (snake_case columns).
 * Use these when building payloads for Supabase; all keys must be snake_case.
 */

export type PostStatus = 'draft' | 'pending' | 'approved' | 'scheduled' | 'posted' | 'rejected';

export interface PostRow {
  id: string;
  user_id: string;
  status: string;
  content?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  scheduled_at?: string | null;
  published_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface EngagementLogRow {
  id: string;
  user_id: string;
  post_id?: string | null;
  action?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface CommentReplyRow {
  id: string;
  user_id: string;
  post_id?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

export interface ReplyLogRow {
  id: string;
  user_id: string;
  created_at?: string;
  [key: string]: unknown;
}

/** engagement_settings – unique key user_id, upsert with onConflict: 'user_id' */
export interface EngagementSettingsRow {
  user_id: string;
  auto_liking?: boolean;
  auto_commenting?: boolean;
  auto_replying?: boolean;
  comment_prompt?: string | null;
  engagement_interval_minutes?: number | null;
  active_days?: string[] | null;
  active_start_time?: string | null;
  active_end_time?: string | null;
  max_engagements_per_day?: number | null;
  webhook_last_sent_at?: string | null;
  reply_webhook_last_sent_at?: string | null;
  reply_interval_minutes?: number | null;
  reply_to_reply_interval_minutes?: number | null;
  auto_generate_image?: boolean;
  auto_generate_video?: boolean;
  [key: string]: unknown;
}

/** user_content_settings – unique key user_id, upsert with onConflict: 'user_id' */
export interface UserContentSettingsRow {
  user_id: string;
  niche?: string | null;
  post_tone?: string | null;
  target_audience?: string | null;
  generation_mode?: string | null;
  custom_generation_prompt?: string | null;
  image_caption_mode?: string | null;
  custom_image_caption?: string | null;
  video_caption_mode?: string | null;
  custom_video_caption?: string | null;
  kie_api_key?: string | null;
  generation_paused?: boolean;
  updated_at?: string;
  [key: string]: unknown;
}

/** linkedin_connections – unique key user_id, upsert with onConflict: 'user_id' */
export interface LinkedInConnectionRow {
  user_id: string;
  li_at_cookie?: string | null;
  jsessionid?: string | null;
  is_active?: boolean;
  last_connected_at?: string | null;
  [key: string]: unknown;
}

/** user_notification_settings – unique key user_id, upsert with onConflict: 'user_id' */
export interface UserNotificationSettingsRow {
  user_id: string;
  [key: string]: unknown;
}

/** schedules – no unique row per user; delete by user_id then insert */
export interface ScheduleRow {
  user_id: string;
  day: string;
  time_slots?: string[];
  enabled?: boolean;
  [key: string]: unknown;
}
