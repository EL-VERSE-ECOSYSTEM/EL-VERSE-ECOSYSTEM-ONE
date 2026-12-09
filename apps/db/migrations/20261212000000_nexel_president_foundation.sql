-- NEXEL social data and President Handle governance foundations.
-- Global event payloads deliberately contain only entity metadata; content,
-- credentials, documents and payment details must never be copied to the feed.

CREATE TABLE IF NOT EXISTS public.nexel_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE CHECK (username ~ '^[a-zA-Z0-9_]{3,30}$'),
  display_name text NOT NULL,
  bio text NOT NULL DEFAULT '',
  avatar_url text,
  cover_url text,
  website_url text,
  interests text[] NOT NULL DEFAULT '{}',
  account_type text NOT NULL DEFAULT 'user'
    CHECK (account_type IN ('user','creator','business','enterprise')),
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nexel_profiles_username ON public.nexel_profiles(lower(username));

CREATE TABLE IF NOT EXISTS public.nexel_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_url text,
  owner_id uuid NOT NULL REFERENCES auth.users(id),
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('public','private')),
  member_count integer NOT NULL DEFAULT 1 CHECK (member_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.nexel_channel_members (
  channel_id uuid NOT NULL REFERENCES public.nexel_channels(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','moderator','owner')),
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (channel_id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_nexel_channel_members_user ON public.nexel_channel_members(user_id,joined_at DESC);

CREATE TABLE IF NOT EXISTS public.nexel_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL DEFAULT '' CHECK (char_length(content) <= 500),
  image_urls jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(image_urls)='array'),
  code_snippet text,
  code_language text,
  tags text[] NOT NULL DEFAULT '{}',
  poll jsonb,
  channel_id uuid REFERENCES public.nexel_channels(id) ON DELETE SET NULL,
  visibility text NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public','followers','channel','subscriber_only')),
  status text NOT NULL DEFAULT 'published'
    CHECK (status IN ('published','hidden','removed','draft')),
  moderation_flag text,
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  comment_count integer NOT NULL DEFAULT 0 CHECK (comment_count >= 0),
  repost_count integer NOT NULL DEFAULT 0 CHECK (repost_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (content <> '' OR code_snippet IS NOT NULL OR jsonb_array_length(image_urls)>0 OR poll IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS idx_nexel_posts_public_feed ON public.nexel_posts(created_at DESC,id DESC)
  WHERE status='published' AND visibility='public';
CREATE INDEX IF NOT EXISTS idx_nexel_posts_author_feed ON public.nexel_posts(author_id,created_at DESC,id DESC)
  WHERE status='published';
CREATE INDEX IF NOT EXISTS idx_nexel_posts_channel_feed ON public.nexel_posts(channel_id,created_at DESC,id DESC)
  WHERE status='published' AND channel_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_nexel_posts_tags ON public.nexel_posts USING gin(tags);

CREATE TABLE IF NOT EXISTS public.nexel_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.nexel_posts(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES public.nexel_comments(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 5000),
  like_count integer NOT NULL DEFAULT 0 CHECK (like_count >= 0),
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('published','hidden','removed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nexel_comments_post_created ON public.nexel_comments(post_id,created_at,id)
  WHERE status='published';

CREATE TABLE IF NOT EXISTS public.nexel_reactions (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES public.nexel_posts(id) ON DELETE CASCADE,
  reaction text NOT NULL DEFAULT 'like' CHECK (reaction IN ('like','love','insightful','celebrate')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,post_id)
);

CREATE TABLE IF NOT EXISTS public.nexel_follows (
  follower_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  followee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id,followee_id),
  CHECK (follower_id <> followee_id)
);
CREATE INDEX IF NOT EXISTS idx_nexel_follows_followee ON public.nexel_follows(followee_id,follower_id);

CREATE TABLE IF NOT EXISTS public.nexel_bookmarks (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES public.nexel_posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,post_id)
);

CREATE TABLE IF NOT EXISTS public.nexel_reposts (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES public.nexel_posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id,post_id)
);

CREATE TABLE IF NOT EXISTS public.nexel_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('dm','group')),
  created_by uuid NOT NULL REFERENCES auth.users(id),
  title text,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.nexel_conversation_members (
  conversation_id uuid NOT NULL REFERENCES public.nexel_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_nexel_conversation_members_user ON public.nexel_conversation_members(user_id,joined_at DESC);

CREATE TABLE IF NOT EXISTS public.nexel_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.nexel_conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id),
  body text,
  attachments jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(attachments)='array'),
  message_type text NOT NULL DEFAULT 'text' CHECK (message_type IN ('text','image','file','code','voice')),
  reply_to_id uuid REFERENCES public.nexel_messages(id) ON DELETE SET NULL,
  deleted_for_all boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (body IS NOT NULL OR jsonb_array_length(attachments)>0)
);
CREATE INDEX IF NOT EXISTS idx_nexel_messages_conversation ON public.nexel_messages(conversation_id,created_at DESC,id DESC);

CREATE TABLE IF NOT EXISTS public.nexel_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nexel_notifications_unread ON public.nexel_notifications(user_id,created_at DESC) WHERE NOT read;

CREATE TABLE IF NOT EXISTS public.nexel_creator_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  monthly_price numeric(10,2) NOT NULL DEFAULT 0 CHECK(monthly_price>=0),
  currency text NOT NULL DEFAULT 'NGN',
  niche text[] NOT NULL DEFAULT '{}',
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.nexel_creator_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES auth.users(id),
  subscriber_id uuid NOT NULL REFERENCES auth.users(id),
  tier text NOT NULL,
  amount numeric(10,2) NOT NULL CHECK(amount>0),
  currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','past_due','cancelled')),
  paystack_subscription_code text,
  current_period_end timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK(creator_id<>subscriber_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_nexel_active_creator_subscription
  ON public.nexel_creator_subscriptions(creator_id,subscriber_id) WHERE status='active';

CREATE TABLE IF NOT EXISTS public.nexel_moderation_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK(content_type IN ('post','comment','message')),
  content_id uuid NOT NULL,
  reason text NOT NULL,
  source text NOT NULL CHECK(source IN ('ai','user_report','auto_flag')),
  severity text NOT NULL CHECK(severity IN ('low','medium','high','critical')),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','removed','escalated')),
  reported_by uuid REFERENCES auth.users(id),
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_nexel_moderation_pending ON public.nexel_moderation_queue(severity DESC,created_at)
  WHERE status='pending';

-- President accounts are provisioned out of band. TOTP secrets must be
-- authenticated-encrypted by the API before storage; plaintext is forbidden.
CREATE TABLE IF NOT EXISTS public.president_accounts (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK(role IN ('president','president_deputy')),
  totp_secret_ciphertext text NOT NULL CHECK(totp_secret_ciphertext LIKE 'v1:%'),
  totp_verified boolean NOT NULL DEFAULT false,
  ip_allowlist inet[] NOT NULL DEFAULT '{}',
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz,
  last_login_ip inet
);
ALTER TABLE public.president_accounts ALTER COLUMN totp_secret_ciphertext DROP NOT NULL;
INSERT INTO public.president_accounts(user_id,role)
SELECT u.id,'president' FROM auth.users u
WHERE lower(u.email)=lower('ixoralyon013@gmail.com')
ON CONFLICT(user_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.feature_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  arm text CHECK(arm IS NULL OR arm IN ('elites','elcoders','elspace','elaccess','nexel')),
  enabled boolean NOT NULL DEFAULT false,
  rollout_pct integer NOT NULL DEFAULT 0 CHECK(rollout_pct BETWEEN 0 AND 100),
  target_roles text[] NOT NULL DEFAULT '{}',
  description text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT(key,arm)
);

CREATE TABLE IF NOT EXISTS public.kill_switches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  scope text NOT NULL CHECK(scope IN ('global','arm','service','feature')),
  arm text CHECK(arm IS NULL OR arm IN ('elites','elcoders','elspace','elaccess','nexel')),
  service text,
  active boolean NOT NULL DEFAULT false,
  reason text,
  activated_by uuid REFERENCES auth.users(id),
  activated_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK((scope='global') OR (scope='arm' AND arm IS NOT NULL) OR (scope='service' AND service IS NOT NULL) OR scope='feature')
);
CREATE INDEX IF NOT EXISTS idx_kill_switches_active ON public.kill_switches(scope,arm,service) WHERE active;

CREATE TABLE IF NOT EXISTS public.global_audit_log (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL,
  actor_role text NOT NULL,
  actor_arm text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  arm text,
  payload jsonb NOT NULL DEFAULT '{}',
  ip_address inet,
  user_agent text,
  impersonated_user_id uuid,
  status text NOT NULL DEFAULT 'success' CHECK(status IN ('success','failure')),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(id,created_at)
) PARTITION BY RANGE(created_at);
CREATE TABLE IF NOT EXISTS public.global_audit_log_default PARTITION OF public.global_audit_log DEFAULT;
CREATE INDEX IF NOT EXISTS idx_global_audit_created ON public.global_audit_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_global_audit_actor ON public.global_audit_log(actor_id,created_at DESC);

CREATE TABLE IF NOT EXISTS public.president_event_stream (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  arm text NOT NULL,
  table_name text NOT NULL,
  action text NOT NULL CHECK(action IN ('insert','update','delete')),
  entity_id uuid,
  actor_id uuid,
  payload jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_president_events_created ON public.president_event_stream(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS idx_president_events_arm_created ON public.president_event_stream(arm,created_at DESC,id DESC);

CREATE TABLE IF NOT EXISTS public.ai_agent_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_key text NOT NULL UNIQUE,
  display_name text NOT NULL,
  arm_scope text CHECK(arm_scope IS NULL OR arm_scope IN ('elites','elcoders','elspace','elaccess','nexel','crm','business','portal','developer','president')),
  model text NOT NULL DEFAULT 'gpt-4o-mini',
  system_prompt text NOT NULL,
  tools_enabled text[] NOT NULL DEFAULT '{}',
  tools_disabled text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'active' CHECK(status IN ('active','paused','error')),
  daily_token_budget bigint NOT NULL DEFAULT 1000000 CHECK(daily_token_budget>=0),
  tokens_used_today bigint NOT NULL DEFAULT 0 CHECK(tokens_used_today>=0),
  updated_by uuid REFERENCES auth.users(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_agent_config ADD COLUMN IF NOT EXISTS agent_key text;
ALTER TABLE public.ai_agent_config ADD COLUMN IF NOT EXISTS arm_scope text;
ALTER TABLE public.ai_agent_config ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active';
CREATE INDEX IF NOT EXISTS idx_ai_agent_config_agent_key
  ON public.ai_agent_config(agent_key) WHERE agent_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.ai_agent_tool_calls (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  agent_key text NOT NULL,
  user_id uuid,
  tool_name text NOT NULL,
  input jsonb,
  output jsonb,
  error text,
  latency_ms integer CHECK(latency_ms IS NULL OR latency_ms>=0),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_agent_tool_calls ADD COLUMN IF NOT EXISTS agent_key text;
CREATE INDEX IF NOT EXISTS idx_agent_calls_agent_created ON public.ai_agent_tool_calls(agent_key,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_calls_user_created ON public.ai_agent_tool_calls(user_id,created_at DESC) WHERE user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  agent_key text NOT NULL,
  title text,
  messages jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(messages)='array'),
  total_tokens integer NOT NULL DEFAULT 0 CHECK(total_tokens>=0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_conversations ADD COLUMN IF NOT EXISTS agent_key text;
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_agent ON public.ai_conversations(user_id,agent_key,updated_at DESC);

CREATE TABLE IF NOT EXISTS public.president_promotion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES auth.users(id),
  arm text NOT NULL CHECK(arm IN ('elites','elcoders','elspace','elaccess','nexel')),
  current_role text NOT NULL,
  target_role text NOT NULL,
  reason text NOT NULL CHECK(char_length(reason) BETWEEN 20 AND 4000),
  status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  reviewed_by uuid REFERENCES auth.users(id),
  review_reason text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  CHECK(current_role<>target_role)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_promotion_one_pending_per_target
  ON public.president_promotion_requests(subject_user_id,arm) WHERE status='pending';
CREATE INDEX IF NOT EXISTS idx_promotion_requests_pending
  ON public.president_promotion_requests(requested_at DESC) WHERE status='pending';

CREATE OR REPLACE FUNCTION public.is_president_user()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS(SELECT 1 FROM public.president_accounts p WHERE p.user_id=(SELECT auth.uid()) AND p.totp_verified)
$$;
REVOKE ALL ON FUNCTION public.is_president_user() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_president_user() TO authenticated,service_role;

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY[
    'nexel_profiles','nexel_channels','nexel_channel_members','nexel_posts','nexel_comments','nexel_reactions','nexel_follows',
    'nexel_bookmarks','nexel_reposts','nexel_conversations','nexel_conversation_members','nexel_messages','nexel_notifications',
    'nexel_creator_profiles','nexel_creator_subscriptions','nexel_moderation_queue','president_accounts','feature_flags','kill_switches',
    'global_audit_log','president_event_stream','ai_agent_config','ai_agent_tool_calls','ai_conversations','president_promotion_requests'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('REVOKE ALL ON public.%I FROM PUBLIC,anon,authenticated',t);
  END LOOP;
END $$;

GRANT SELECT ON public.nexel_profiles,public.nexel_channels,public.nexel_posts,public.nexel_comments,
  public.nexel_reactions,public.nexel_follows,public.nexel_channel_members,public.nexel_conversations,
  public.nexel_conversation_members,public.nexel_messages,public.nexel_notifications,public.nexel_creator_profiles,
  public.nexel_creator_subscriptions,public.nexel_bookmarks,public.nexel_reposts TO authenticated;
GRANT ALL ON public.nexel_profiles,public.nexel_channels,public.nexel_posts,public.nexel_comments,
  public.nexel_reactions,public.nexel_follows,public.nexel_channel_members,public.nexel_conversations,
  public.nexel_conversation_members,public.nexel_messages,public.nexel_notifications,public.nexel_creator_profiles,
  public.nexel_creator_subscriptions,public.nexel_bookmarks,public.nexel_reposts,public.nexel_moderation_queue TO service_role;
GRANT SELECT ON public.feature_flags,public.kill_switches TO authenticated;
GRANT SELECT ON public.president_accounts,public.global_audit_log,public.president_event_stream,
  public.ai_agent_config,public.ai_agent_tool_calls TO service_role;
GRANT SELECT,UPDATE ON public.president_promotion_requests TO service_role;
GRANT INSERT ON public.global_audit_log,public.president_event_stream,public.ai_agent_tool_calls TO service_role;
GRANT UPDATE ON public.president_accounts,public.feature_flags,public.kill_switches,public.ai_agent_config TO service_role;
GRANT DELETE ON public.feature_flags,public.kill_switches TO service_role;
GRANT SELECT,INSERT,UPDATE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
GRANT USAGE,SELECT ON SEQUENCE public.president_event_stream_id_seq,public.ai_agent_tool_calls_id_seq TO service_role;

-- Publicly visible profile and posts; private feeds remain participant-only.
DROP POLICY IF EXISTS nexel_profile_public_read ON public.nexel_profiles;
CREATE POLICY nexel_profile_public_read ON public.nexel_profiles FOR SELECT TO anon,authenticated USING(true);
DROP POLICY IF EXISTS nexel_profile_owner_update ON public.nexel_profiles;
CREATE POLICY nexel_profile_owner_update ON public.nexel_profiles FOR UPDATE TO authenticated USING(user_id=(SELECT auth.uid())) WITH CHECK(user_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.arm='nexel' AND r.status='active'));
DROP POLICY IF EXISTS nexel_channels_public_read ON public.nexel_channels;
CREATE POLICY nexel_channels_public_read ON public.nexel_channels FOR SELECT TO anon,authenticated USING(visibility='public');
DROP POLICY IF EXISTS nexel_channel_members_read ON public.nexel_channel_members;
CREATE POLICY nexel_channel_members_read ON public.nexel_channel_members FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS nexel_posts_read ON public.nexel_posts;
CREATE POLICY nexel_posts_read ON public.nexel_posts FOR SELECT TO anon,authenticated USING(
  status='published' AND (
    (visibility='public' AND (channel_id IS NULL OR EXISTS(SELECT 1 FROM public.nexel_channels c WHERE c.id=channel_id AND c.visibility='public')))
    OR (author_id=(SELECT auth.uid()))
    OR (visibility='followers' AND EXISTS(SELECT 1 FROM public.nexel_follows f WHERE f.follower_id=(SELECT auth.uid()) AND f.followee_id=author_id))
    OR (visibility='channel' AND EXISTS(SELECT 1 FROM public.nexel_channel_members cm WHERE cm.channel_id=nexel_posts.channel_id AND cm.user_id=(SELECT auth.uid())))
    OR (visibility='subscriber_only' AND EXISTS(SELECT 1 FROM public.nexel_creator_subscriptions s WHERE s.creator_id=author_id AND s.subscriber_id=(SELECT auth.uid()) AND s.status='active' AND s.current_period_end>now()))
  ));
DROP POLICY IF EXISTS nexel_posts_author_read_nonpublished ON public.nexel_posts;
CREATE POLICY nexel_posts_author_read_nonpublished ON public.nexel_posts FOR SELECT TO authenticated USING(author_id=(SELECT auth.uid()) OR public.is_president_user());
DROP POLICY IF EXISTS nexel_comments_read ON public.nexel_comments;
CREATE POLICY nexel_comments_read ON public.nexel_comments FOR SELECT TO anon,authenticated USING(status='published' AND EXISTS(SELECT 1 FROM public.nexel_posts p WHERE p.id=post_id));
DROP POLICY IF EXISTS nexel_reactions_read ON public.nexel_reactions;
CREATE POLICY nexel_reactions_read ON public.nexel_reactions FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.nexel_posts p WHERE p.id=post_id));
DROP POLICY IF EXISTS nexel_follows_read ON public.nexel_follows;
CREATE POLICY nexel_follows_read ON public.nexel_follows FOR SELECT TO authenticated USING(follower_id=(SELECT auth.uid()) OR followee_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS nexel_bookmarks_self ON public.nexel_bookmarks;
CREATE POLICY nexel_bookmarks_self ON public.nexel_bookmarks FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS nexel_reposts_self ON public.nexel_reposts;
CREATE POLICY nexel_reposts_self ON public.nexel_reposts FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS nexel_conversation_members_self ON public.nexel_conversation_members;
CREATE POLICY nexel_conversation_members_self ON public.nexel_conversation_members FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) OR EXISTS(SELECT 1 FROM public.nexel_conversation_members cm WHERE cm.conversation_id=nexel_conversation_members.conversation_id AND cm.user_id=(SELECT auth.uid())));
DROP POLICY IF EXISTS nexel_conversations_members ON public.nexel_conversations;
CREATE POLICY nexel_conversations_members ON public.nexel_conversations FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.nexel_conversation_members cm WHERE cm.conversation_id=id AND cm.user_id=(SELECT auth.uid())));
DROP POLICY IF EXISTS nexel_messages_members ON public.nexel_messages;
CREATE POLICY nexel_messages_members ON public.nexel_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.nexel_conversation_members cm WHERE cm.conversation_id=nexel_messages.conversation_id AND cm.user_id=(SELECT auth.uid())));
DROP POLICY IF EXISTS nexel_notifications_self ON public.nexel_notifications;
CREATE POLICY nexel_notifications_self ON public.nexel_notifications FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
DROP POLICY IF EXISTS nexel_creator_public_read ON public.nexel_creator_profiles;
CREATE POLICY nexel_creator_public_read ON public.nexel_creator_profiles FOR SELECT TO anon,authenticated USING(verified AND EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=user_id AND r.arm='nexel' AND r.role='nexel_creator' AND r.status='active'));
DROP POLICY IF EXISTS nexel_subscriptions_participants ON public.nexel_creator_subscriptions;
CREATE POLICY nexel_subscriptions_participants ON public.nexel_creator_subscriptions FOR SELECT TO authenticated USING(creator_id=(SELECT auth.uid()) OR subscriber_id=(SELECT auth.uid()));

DROP POLICY IF EXISTS feature_flags_read_authenticated ON public.feature_flags;
CREATE POLICY feature_flags_read_authenticated ON public.feature_flags FOR SELECT TO authenticated USING(true);
DROP POLICY IF EXISTS kill_switches_read_authenticated ON public.kill_switches;
CREATE POLICY kill_switches_read_authenticated ON public.kill_switches FOR SELECT TO authenticated USING(true);
DROP POLICY IF EXISTS president_accounts_self ON public.president_accounts;
CREATE POLICY president_accounts_self ON public.president_accounts FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) AND public.is_president_user());
DROP POLICY IF EXISTS global_audit_president_read ON public.global_audit_log;
CREATE POLICY global_audit_president_read ON public.global_audit_log FOR SELECT TO authenticated USING(public.is_president_user());
DROP POLICY IF EXISTS president_events_president_read ON public.president_event_stream;
CREATE POLICY president_events_president_read ON public.president_event_stream FOR SELECT TO authenticated USING(public.is_president_user());
DROP POLICY IF EXISTS agent_config_president_read ON public.ai_agent_config;
CREATE POLICY agent_config_president_read ON public.ai_agent_config FOR SELECT TO authenticated USING(public.is_president_user());
DROP POLICY IF EXISTS agent_calls_scoped_read ON public.ai_agent_tool_calls;
CREATE POLICY agent_calls_scoped_read ON public.ai_agent_tool_calls FOR SELECT TO authenticated USING(public.is_president_user() OR EXISTS(SELECT 1 FROM public.ai_agent_config c JOIN public.user_roles r ON r.arm=c.arm_scope AND r.user_id=(SELECT auth.uid()) AND r.role='md_'||c.arm_scope AND r.status='active' WHERE c.agent_key=ai_agent_tool_calls.agent_key));
DROP POLICY IF EXISTS ai_conversations_owner_read ON public.ai_conversations;
CREATE POLICY ai_conversations_owner_read ON public.ai_conversations FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()) OR public.is_president_user());
DROP POLICY IF EXISTS ai_conversations_owner_write ON public.ai_conversations;
CREATE POLICY ai_conversations_owner_write ON public.ai_conversations FOR INSERT TO authenticated WITH CHECK(user_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.ai_agent_config a WHERE a.agent_key=ai_conversations.agent_key AND a.status='active'));
DROP POLICY IF EXISTS ai_conversations_owner_update ON public.ai_conversations;
CREATE POLICY ai_conversations_owner_update ON public.ai_conversations FOR UPDATE TO authenticated USING(user_id=(SELECT auth.uid())) WITH CHECK(user_id=(SELECT auth.uid()));

DROP POLICY IF EXISTS president_promotion_service_only ON public.president_promotion_requests;
CREATE POLICY president_promotion_service_only ON public.president_promotion_requests TO service_role USING(true) WITH CHECK(true);

CREATE OR REPLACE FUNCTION public.submit_promotion_request(p_arm text,p_target_role text,p_reason text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid := auth.uid(); v_role text; v_id uuid;
BEGIN
  IF v_user IS NULL OR char_length(trim(p_reason)) NOT BETWEEN 20 AND 4000 THEN RAISE EXCEPTION 'valid authenticated request and reason required'; END IF;
  IF p_arm NOT IN ('elites','elcoders','elspace','elaccess','nexel') OR p_target_role !~ '^[a-z][a-z0-9_]{1,63}$' OR p_target_role IN ('president','president_deputy') THEN RAISE EXCEPTION 'invalid promotion target'; END IF;
  SELECT r.role INTO v_role FROM public.user_roles r WHERE r.user_id=v_user AND r.arm=p_arm AND r.status='active' ORDER BY r.granted_at DESC LIMIT 1;
  IF v_role IS NULL OR v_role=p_target_role THEN RAISE EXCEPTION 'active role required'; END IF;
  INSERT INTO public.president_promotion_requests(subject_user_id,requested_by,arm,current_role,target_role,reason)
  VALUES(v_user,v_user,p_arm,v_role,p_target_role,trim(p_reason)) RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_promotion_request(text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_promotion_request(text,text,text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.president_review_promotion(p_request_id uuid,p_actor_id uuid,p_decision text,p_reason text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_req public.president_promotion_requests%ROWTYPE;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.president_accounts p WHERE p.user_id=p_actor_id AND p.role='president' AND p.totp_verified) THEN
    RAISE EXCEPTION 'only an MFA-verified President may review promotions';
  END IF;
  IF p_decision NOT IN ('approve','reject') THEN RAISE EXCEPTION 'decision must be approve or reject'; END IF;
  SELECT * INTO v_req FROM public.president_promotion_requests WHERE id=p_request_id AND status='pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'pending promotion request not found'; END IF;
  IF p_decision='approve' THEN
    IF NOT EXISTS(SELECT 1 FROM public.user_roles r WHERE r.user_id=v_req.subject_user_id AND r.arm=v_req.arm AND r.role=v_req.current_role AND r.status='active') THEN
      RAISE EXCEPTION 'applicant role changed since the request was submitted';
    END IF;
    PERFORM set_config('elverse.president_promotion','approved',true);
    UPDATE public.user_roles SET status='revoked' WHERE user_id=v_req.subject_user_id AND arm=v_req.arm AND role=v_req.current_role AND status='active';
    INSERT INTO public.user_roles(user_id,arm,role,status,granted_by)
      VALUES(v_req.subject_user_id,v_req.arm,v_req.target_role,'active',p_actor_id)
      ON CONFLICT(user_id,arm,role) DO UPDATE SET status='active',granted_by=EXCLUDED.granted_by,granted_at=now();
  END IF;
  UPDATE public.president_promotion_requests SET status=CASE WHEN p_decision='approve' THEN 'approved' ELSE 'rejected' END,
    reviewed_by=p_actor_id,review_reason=p_reason,reviewed_at=now() WHERE id=v_req.id;
  INSERT INTO public.global_audit_log(actor_id,actor_role,actor_arm,action,entity_type,entity_id,arm,payload)
  VALUES(p_actor_id,'president','president','promotion.'||p_decision,'user_role',v_req.subject_user_id,v_req.arm,
    jsonb_build_object('from_role',v_req.current_role,'to_role',v_req.target_role,'request_id',v_req.id,'reason',p_reason));
  RETURN jsonb_build_object('request_id',v_req.id,'status',CASE WHEN p_decision='approve' THEN 'approved' ELSE 'rejected' END);
END;
$$;
REVOKE ALL ON FUNCTION public.president_review_promotion(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.president_review_promotion(uuid,uuid,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.guard_user_role_promotion()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF current_setting('elverse.president_promotion',true)='approved' THEN RETURN NEW; END IF;
  IF TG_OP='UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'role promotions require President approval';
  END IF;
  IF TG_OP='INSERT' AND (left(NEW.role,3)='md_' OR EXISTS(
    SELECT 1 FROM public.user_roles r WHERE r.user_id=NEW.user_id AND r.arm=NEW.arm AND r.status='active')) THEN
    RAISE EXCEPTION 'additional roles and MD access require President approval';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_user_role_promotion() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS trg_guard_user_role_promotion ON public.user_roles;
CREATE TRIGGER trg_guard_user_role_promotion BEFORE INSERT OR UPDATE OF role ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.guard_user_role_promotion();

CREATE OR REPLACE FUNCTION public.broadcast_to_president()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_row jsonb;
  v_entity_id uuid;
  v_arm text;
  v_action text := lower(TG_OP);
  v_payload jsonb;
BEGIN
  v_row := CASE WHEN TG_OP='DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(NEW) END;
  BEGIN v_entity_id := NULLIF(v_row->>'id','')::uuid; EXCEPTION WHEN OTHERS THEN v_entity_id := NULL; END;
  v_arm := CASE
    WHEN left(TG_TABLE_NAME,7)='elites_' THEN 'elites'
    WHEN left(TG_TABLE_NAME,9)='elcoders_' THEN 'elcoders'
    WHEN left(TG_TABLE_NAME,8)='elspace_' THEN 'elspace'
    WHEN left(TG_TABLE_NAME,9)='elaccess_' THEN 'elaccess'
    WHEN left(TG_TABLE_NAME,6)='nexel_' THEN 'nexel'
    WHEN left(TG_TABLE_NAME,4)='crm_' THEN 'crm'
    ELSE COALESCE(NULLIF(v_row->>'arm',''),'global')
  END;
  v_payload := jsonb_build_object('redacted',true,'table',TG_TABLE_NAME);
  INSERT INTO public.president_event_stream(arm,table_name,action,entity_id,actor_id,payload)
  VALUES(v_arm,TG_TABLE_NAME,v_action,v_entity_id,auth.uid(),v_payload);
  PERFORM realtime.send(jsonb_build_object('arm',v_arm,'table',TG_TABLE_NAME,'action',v_action,'entity_id',v_entity_id,'payload',v_payload),'mutation','president:events',true);
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.broadcast_to_president() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.broadcast_to_president() TO service_role;

-- Attach the metadata-only firehose to arm and CRM tables already present,
-- plus NEXEL tables. Never alter realtime.messages: Supabase owns that table.
DO $$ DECLARE t record; trig text; BEGIN
  FOR t IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relkind IN ('r','p') AND (
      left(c.relname,7)='elites_' OR left(c.relname,9)='elcoders_' OR
      left(c.relname,8)='elspace_' OR left(c.relname,9)='elaccess_' OR
      left(c.relname,6)='nexel_' OR left(c.relname,4)='crm_' OR c.relname='payments'
    ) AND c.relname NOT IN ('president_event_stream','global_audit_log')
  LOOP
    trig := 'trg_president_'||substr(md5(t.relname),1,12);
    BEGIN
      EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I',trig,t.relname);
      EXECUTE format('CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.broadcast_to_president()',trig,t.relname);
    EXCEPTION WHEN insufficient_privilege THEN
      RAISE NOTICE 'Skipping President event trigger on public.% because migration role does not own it',t.relname;
    END;
  END LOOP;
END $$;
