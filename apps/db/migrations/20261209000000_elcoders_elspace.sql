-- EL CODERS + EL SPACE arm-scoped data foundation.
-- Supabase auth.users is shared: registering the same email on another arm
-- must add a distinct arm role to the existing identity, not duplicate it.

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  arm text NOT NULL CHECK (arm IN ('elites','elcoders','elspace','elaccess','nexel')),
  role text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending','active','suspended','revoked')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by uuid REFERENCES auth.users(id),
  UNIQUE (user_id, arm, role)
);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_arm_status ON public.user_roles(user_id, arm, status);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
CREATE POLICY user_roles_read_self ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

-- Profiles already exists in this project; keep its existing global profile
-- columns and store arm-specific registration answers in a separate table.
CREATE TABLE IF NOT EXISTS public.arm_profiles (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  arm text NOT NULL CHECK (arm IN ('elcoders','elspace')),
  full_name text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, arm)
);
ALTER TABLE public.arm_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.arm_profiles FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.arm_profiles TO authenticated;
CREATE POLICY arm_profiles_self ON public.arm_profiles FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));

-- One shared payment ledger for both products. Paystack references are unique
-- and immutable from the client-facing side; service_role performs fulfillment.
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  arm text NOT NULL CHECK (arm IN ('elcoders','elspace')),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  purpose text NOT NULL CHECK (purpose IN ('invoice','deposit','milestone','escrow','subscription')),
  related_id uuid NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'NGN',
  reference text NOT NULL UNIQUE CHECK (reference ~ '^elv_[0-9a-fA-F-]{36}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','success','failed','refunded')),
  paystack_transaction_id bigint,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_payments_user_arm_created ON public.payments(user_id, arm, created_at DESC);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.payments FROM anon, authenticated;
GRANT SELECT ON public.payments TO authenticated;
CREATE POLICY payments_read_owner ON public.payments FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE TABLE IF NOT EXISTS public.elcoders_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_id uuid NOT NULL REFERENCES auth.users(id),
  developer_id uuid REFERENCES auth.users(id), senior_dev_id uuid REFERENCES auth.users(id),
  title text NOT NULL, description text, scope_doc_url text, stack text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'scoping' CHECK (status IN ('scoping','in_progress','review','delivered','cancelled')),
  budget numeric(10,2) CHECK (budget IS NULL OR budget >= 0), currency text NOT NULL DEFAULT 'NGN',
  deadline date, delivered_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_elcoders_projects_client ON public.elcoders_projects(client_id);
CREATE INDEX IF NOT EXISTS idx_elcoders_projects_developer ON public.elcoders_projects(developer_id) WHERE developer_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.elcoders_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL UNIQUE REFERENCES public.elcoders_projects(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES auth.users(id), developer_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_elcoders_conversations_participants ON public.elcoders_conversations(client_id,developer_id);

CREATE TABLE IF NOT EXISTS public.elcoders_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES public.elcoders_projects(id) ON DELETE CASCADE,
  title text NOT NULL, description text, amount numeric(10,2) NOT NULL CHECK (amount >= 0), due_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','review','approved','delivered')),
  sort_order integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_elcoders_milestones_project ON public.elcoders_milestones(project_id, sort_order);

CREATE TABLE IF NOT EXISTS public.elcoders_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES public.elcoders_projects(id) ON DELETE CASCADE,
  milestone_id uuid REFERENCES public.elcoders_milestones(id), developer_id uuid NOT NULL REFERENCES auth.users(id),
  title text NOT NULL, description text, files jsonb NOT NULL DEFAULT '[]'::jsonb, git_commit text,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','changes_requested','approved','rejected')),
  feedback text, submitted_at timestamptz NOT NULL DEFAULT now(), approved_at timestamptz,
  revision_count integer NOT NULL DEFAULT 0 CHECK (revision_count BETWEEN 0 AND 3)
);
CREATE INDEX IF NOT EXISTS idx_elcoders_deliverables_project ON public.elcoders_deliverables(project_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.elcoders_time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), developer_id uuid NOT NULL REFERENCES auth.users(id),
  project_id uuid NOT NULL REFERENCES public.elcoders_projects(id), started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz, duration_secs integer CHECK (duration_secs IS NULL OR duration_secs >= 0),
  status text NOT NULL DEFAULT 'running' CHECK (status IN ('running','paused','completed')), notes text,
  created_at timestamptz NOT NULL DEFAULT now(), CHECK ((status = 'completed') = (ended_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_elcoders_time_entries_dev ON public.elcoders_time_entries(developer_id, started_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_elcoders_one_running_timer ON public.elcoders_time_entries(developer_id) WHERE status='running';

CREATE TABLE IF NOT EXISTS public.elcoders_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES public.elcoders_projects(id),
  client_id uuid NOT NULL REFERENCES auth.users(id), milestone_id uuid REFERENCES public.elcoders_milestones(id),
  amount numeric(10,2) NOT NULL CHECK (amount > 0), currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','overdue','refunded')),
  due_date date, payment_id uuid REFERENCES public.payments(id), issued_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_elcoders_invoices_client ON public.elcoders_invoices(client_id, issued_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_elcoders_invoice_per_milestone ON public.elcoders_invoices(project_id,milestone_id) WHERE milestone_id IS NOT NULL;

-- Audit each project deposit or milestone charge separately from invoices.
CREATE TABLE IF NOT EXISTS public.elcoders_project_funding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.elcoders_projects(id) ON DELETE CASCADE,
  milestone_id uuid REFERENCES public.elcoders_milestones(id),
  payment_id uuid NOT NULL UNIQUE REFERENCES public.payments(id),
  kind text NOT NULL CHECK (kind IN ('deposit','milestone')),
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((kind='deposit' AND milestone_id IS NULL) OR (kind='milestone' AND milestone_id IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_elcoders_funding_deposit_once ON public.elcoders_project_funding(project_id) WHERE kind='deposit';
CREATE UNIQUE INDEX IF NOT EXISTS idx_elcoders_funding_milestone_once ON public.elcoders_project_funding(milestone_id) WHERE kind='milestone';
ALTER TABLE public.elcoders_project_funding ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.elcoders_project_funding FROM anon,authenticated;

CREATE OR REPLACE FUNCTION public.fulfill_elcoders_payment(p_payment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_payment public.payments%ROWTYPE; v_project public.elcoders_projects%ROWTYPE; v_milestone public.elcoders_milestones%ROWTYPE;
        v_invoice public.elcoders_invoices%ROWTYPE;
BEGIN
  SELECT * INTO v_payment FROM public.payments WHERE id=p_payment AND arm='elcoders' AND status='success' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'successful EL CODERS payment required'; END IF;
  IF v_payment.purpose='invoice' THEN
    UPDATE public.elcoders_invoices SET status='paid',payment_id=p_payment,paid_at=now()
      WHERE id=v_payment.related_id AND client_id=v_payment.user_id AND amount=v_payment.amount AND currency=v_payment.currency AND status='pending'
      RETURNING * INTO v_invoice;
    IF NOT FOUND THEN
      IF EXISTS(SELECT 1 FROM public.elcoders_invoices WHERE id=v_payment.related_id AND payment_id=p_payment AND status='paid') THEN RETURN; END IF;
      RAISE EXCEPTION 'invoice payment does not match';
    END IF;
    SELECT * INTO v_project FROM public.elcoders_projects WHERE id=v_invoice.project_id;
    IF v_project.developer_id IS NOT NULL THEN
      INSERT INTO public.elcoders_wallets(user_id,available,lifetime_earned,currency)
        VALUES(v_project.developer_id,v_invoice.amount,v_invoice.amount,v_invoice.currency)
        ON CONFLICT(user_id) DO UPDATE SET available=public.elcoders_wallets.available+EXCLUDED.available,
          lifetime_earned=public.elcoders_wallets.lifetime_earned+EXCLUDED.lifetime_earned,updated_at=now();
    END IF;
  ELSIF v_payment.purpose='deposit' THEN
    SELECT * INTO v_project FROM public.elcoders_projects WHERE id=v_payment.related_id AND client_id=v_payment.user_id FOR UPDATE;
    IF NOT FOUND OR v_project.budget IS NULL OR round(v_project.budget*0.30,2)<>v_payment.amount OR v_project.currency<>v_payment.currency THEN RAISE EXCEPTION 'deposit does not match project'; END IF;
    INSERT INTO public.elcoders_project_funding(project_id,payment_id,kind,amount) VALUES(v_project.id,p_payment,'deposit',v_payment.amount) ON CONFLICT(payment_id) DO NOTHING;
    UPDATE public.elcoders_projects SET status='in_progress',updated_at=now() WHERE id=v_project.id AND status='scoping';
  ELSIF v_payment.purpose='milestone' THEN
    SELECT m.* INTO v_milestone FROM public.elcoders_milestones m WHERE m.id=v_payment.related_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'milestone not found'; END IF;
    SELECT p.* INTO v_project FROM public.elcoders_projects p WHERE p.id=v_milestone.project_id AND p.client_id=v_payment.user_id FOR UPDATE;
    IF NOT FOUND OR v_milestone.amount<>v_payment.amount OR v_project.currency<>v_payment.currency THEN RAISE EXCEPTION 'milestone payment does not match'; END IF;
    INSERT INTO public.elcoders_project_funding(project_id,milestone_id,payment_id,kind,amount) VALUES(v_project.id,v_milestone.id,p_payment,'milestone',v_payment.amount) ON CONFLICT(payment_id) DO NOTHING;
    UPDATE public.elcoders_milestones SET status='in_progress' WHERE id=v_milestone.id AND status='pending';
  ELSE RAISE EXCEPTION 'unsupported EL CODERS payment purpose'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.fulfill_elcoders_payment(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.fulfill_elcoders_payment(uuid) TO service_role;

CREATE TABLE IF NOT EXISTS public.elcoders_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), developer_id uuid NOT NULL REFERENCES auth.users(id),
  amount numeric(10,2) NOT NULL CHECK (amount > 0), currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','processing','paid','rejected')),
  requested_at timestamptz NOT NULL DEFAULT now(), approved_by uuid REFERENCES auth.users(id), paid_at timestamptz,
  paystack_transfer_code text, paystack_transfer_reference text, paystack_recipient_code text, rejection_reason text
);
CREATE INDEX IF NOT EXISTS idx_elcoders_payouts_dev ON public.elcoders_payouts(developer_id, requested_at DESC);

CREATE TABLE IF NOT EXISTS public.elcoders_wallets (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  available numeric(12,2) NOT NULL DEFAULT 0 CHECK (available >= 0),
  pending_payout numeric(12,2) NOT NULL DEFAULT 0 CHECK (pending_payout >= 0),
  lifetime_earned numeric(12,2) NOT NULL DEFAULT 0 CHECK (lifetime_earned >= 0),
  currency text NOT NULL DEFAULT 'NGN', updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.elspace_gigs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_id uuid NOT NULL REFERENCES auth.users(id), title text NOT NULL,
  description text NOT NULL, category text NOT NULL, skills text[] NOT NULL DEFAULT '{}',
  budget_type text NOT NULL CHECK (budget_type IN ('fixed','hourly')), budget_min numeric(10,2), budget_max numeric(10,2),
  currency text NOT NULL DEFAULT 'NGN', deadline date,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','open','in_progress','completed','closed')),
  attachments jsonb NOT NULL DEFAULT '[]'::jsonb, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (budget_min IS NULL OR budget_min >= 0), CHECK (budget_max IS NULL OR budget_max >= 0),
  CHECK (budget_min IS NULL OR budget_max IS NULL OR budget_min <= budget_max)
);
CREATE INDEX IF NOT EXISTS idx_elspace_gigs_open_created ON public.elspace_gigs(created_at DESC) WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_elspace_gigs_client ON public.elspace_gigs(client_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gig_id uuid NOT NULL REFERENCES public.elspace_gigs(id) ON DELETE CASCADE,
  freelancer_id uuid NOT NULL REFERENCES auth.users(id), cover_letter text NOT NULL,
  bid_amount numeric(10,2) NOT NULL CHECK (bid_amount > 0), timeline_days integer NOT NULL CHECK (timeline_days > 0),
  milestones jsonb NOT NULL DEFAULT '[]'::jsonb, attachments jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','shortlisted','accepted','rejected','withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(gig_id, freelancer_id)
);
CREATE INDEX IF NOT EXISTS idx_elspace_proposals_freelancer ON public.elspace_proposals(freelancer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_elspace_proposals_gig ON public.elspace_proposals(gig_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gig_id uuid NOT NULL REFERENCES public.elspace_gigs(id),
  proposal_id uuid NOT NULL UNIQUE REFERENCES public.elspace_proposals(id), client_id uuid NOT NULL REFERENCES auth.users(id),
  freelancer_id uuid NOT NULL REFERENCES auth.users(id), total_amount numeric(10,2) NOT NULL CHECK (total_amount > 0),
  currency text NOT NULL DEFAULT 'NGN', status text NOT NULL DEFAULT 'pending_escrow'
    CHECK (status IN ('pending_escrow','active','in_dispute','completed','cancelled')), created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_elspace_contracts_client ON public.elspace_contracts(client_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_elspace_contracts_freelancer ON public.elspace_contracts(freelancer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contract_id uuid NOT NULL REFERENCES public.elspace_contracts(id) ON DELETE CASCADE,
  title text NOT NULL, description text, amount numeric(10,2) NOT NULL CHECK (amount > 0), due_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','review','approved','disputed')), sort_order integer NOT NULL,
  UNIQUE(contract_id, sort_order)
);
CREATE INDEX IF NOT EXISTS idx_elspace_milestones_contract ON public.elspace_milestones(contract_id, sort_order);

CREATE TABLE IF NOT EXISTS public.elspace_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), milestone_id uuid NOT NULL REFERENCES public.elspace_milestones(id) ON DELETE CASCADE,
  freelancer_id uuid NOT NULL REFERENCES auth.users(id), description text NOT NULL, files jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','changes_requested','approved')),
  feedback text, submitted_at timestamptz NOT NULL DEFAULT now(), approved_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_elspace_deliverables_milestone ON public.elspace_deliverables(milestone_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_escrow_holds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contract_id uuid NOT NULL UNIQUE REFERENCES public.elspace_contracts(id),
  amount numeric(10,2) NOT NULL CHECK (amount > 0), currency text NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','funded','partially_released','released','refunded')),
  payment_id uuid REFERENCES public.payments(id), funded_at timestamptz, released_at timestamptz
);
CREATE TABLE IF NOT EXISTS public.elspace_escrow_releases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), escrow_id uuid NOT NULL REFERENCES public.elspace_escrow_holds(id),
  milestone_id uuid REFERENCES public.elspace_milestones(id), amount numeric(10,2) NOT NULL CHECK (amount > 0),
  released_to uuid NOT NULL REFERENCES auth.users(id), reason text, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(escrow_id, milestone_id)
);

CREATE TABLE IF NOT EXISTS public.elspace_wallets (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, available numeric(12,2) NOT NULL DEFAULT 0 CHECK (available >= 0),
  in_escrow numeric(12,2) NOT NULL DEFAULT 0 CHECK (in_escrow >= 0), pending_payout numeric(12,2) NOT NULL DEFAULT 0 CHECK (pending_payout >= 0),
  lifetime_earned numeric(12,2) NOT NULL DEFAULT 0 CHECK (lifetime_earned >= 0), currency text NOT NULL DEFAULT 'NGN', updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.arm_bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  arm text NOT NULL CHECK (arm IN ('elcoders','elspace')), bank_name text NOT NULL, account_name text NOT NULL,
  account_number_last4 char(4) NOT NULL CHECK (account_number_last4 ~ '^[0-9]{4}$'), currency text NOT NULL DEFAULT 'NGN',
  paystack_recipient_code text NOT NULL, active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id,arm,id), UNIQUE(paystack_recipient_code)
);
CREATE INDEX IF NOT EXISTS idx_arm_bank_accounts_user ON public.arm_bank_accounts(user_id,arm) WHERE active;
CREATE TABLE IF NOT EXISTS public.elspace_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), freelancer_id uuid NOT NULL REFERENCES auth.users(id),
  amount numeric(10,2) NOT NULL CHECK (amount > 0), currency text NOT NULL DEFAULT 'NGN', bank_account_id uuid,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','processing','paid','rejected')),
  requested_at timestamptz NOT NULL DEFAULT now(), approved_by uuid REFERENCES auth.users(id), paid_at timestamptz,
  paystack_transfer_code text, paystack_transfer_reference text, paystack_recipient_code text, rejection_reason text
);
CREATE INDEX IF NOT EXISTS idx_elspace_payouts_freelancer ON public.elspace_payouts(freelancer_id, requested_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contract_id uuid NOT NULL REFERENCES public.elspace_contracts(id),
  raised_by uuid NOT NULL REFERENCES auth.users(id), reason text NOT NULL, evidence jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','under_review','resolved','escalated')),
  resolution text, amount_to_freelancer numeric(10,2), amount_to_client numeric(10,2), resolved_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz,
  CHECK (amount_to_freelancer IS NULL OR amount_to_freelancer >= 0), CHECK (amount_to_client IS NULL OR amount_to_client >= 0)
);
CREATE INDEX IF NOT EXISTS idx_elspace_disputes_contract ON public.elspace_disputes(contract_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.elspace_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), client_id uuid NOT NULL REFERENCES auth.users(id), plan_code text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','past_due','cancelled')),
  current_period_start timestamptz, current_period_end timestamptz, paystack_subscription_code text, paystack_email_token text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_elspace_subscriptions_client ON public.elspace_subscriptions(client_id, status);

-- Existing support tables are shared by the legacy app; explicitly scope every
-- ticket and message to an arm so a user or arm administrator cannot cross-read.
-- Keep this migration usable when it is applied on its own in Supabase SQL
-- Editor, where the older support-ticket migration may not have been applied.
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  subject text NOT NULL,
  description text NOT NULL,
  category text CHECK (category IN ('billing','technical','account','feature_request','other')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low','medium','high','urgent')),
  status text DEFAULT 'open' CHECK (status IN ('open','in_progress','waiting_customer','resolved','closed')),
  assigned_to uuid REFERENCES public.profiles(user_id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.ticket_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.support_tickets(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  sender_type text NOT NULL CHECK (sender_type IN ('customer','agent','system')),
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.support_tickets ADD COLUMN IF NOT EXISTS arm text NOT NULL DEFAULT 'elites';
ALTER TABLE public.support_tickets DROP CONSTRAINT IF EXISTS support_tickets_arm_check;
ALTER TABLE public.support_tickets ADD CONSTRAINT support_tickets_arm_check
  CHECK (arm IN ('elites','elcoders','elspace','elaccess','nexel'));
ALTER TABLE public.ticket_messages ADD COLUMN IF NOT EXISTS is_internal boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_support_tickets_arm_status ON public.support_tickets(arm,status,priority,updated_at DESC);
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.support_tickets, public.ticket_messages FROM anon, authenticated;
GRANT SELECT, INSERT ON public.support_tickets, public.ticket_messages TO authenticated;
GRANT ALL ON public.support_tickets, public.ticket_messages TO service_role;
DROP POLICY IF EXISTS "Users view own support tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Users insert support tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Users view messages for accessible tickets" ON public.ticket_messages;
DROP POLICY IF EXISTS support_tickets_arm_read ON public.support_tickets;
DROP POLICY IF EXISTS support_tickets_arm_insert ON public.support_tickets;
DROP POLICY IF EXISTS ticket_messages_arm_read ON public.ticket_messages;
DROP POLICY IF EXISTS ticket_messages_arm_insert ON public.ticket_messages;
CREATE POLICY support_tickets_arm_read ON public.support_tickets FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=(SELECT auth.uid()) AND r.arm=support_tickets.arm AND r.status='active'
    AND (support_tickets.user_id=(SELECT auth.uid()) OR r.role IN ('support_'||support_tickets.arm,'md_'||support_tickets.arm)))
);
CREATE POLICY support_tickets_arm_insert ON public.support_tickets FOR INSERT TO authenticated WITH CHECK (
  user_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id=(SELECT auth.uid())
    AND r.arm=support_tickets.arm AND r.status='active' AND r.role NOT LIKE 'md_%' AND r.role NOT LIKE 'support_%')
);
CREATE POLICY ticket_messages_arm_read ON public.ticket_messages FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.support_tickets t JOIN public.user_roles r ON r.user_id=(SELECT auth.uid())
    AND r.arm=t.arm AND r.status='active' WHERE t.id=ticket_messages.ticket_id
      AND (t.user_id=(SELECT auth.uid()) AND ticket_messages.is_internal=false OR r.role IN ('support_'||t.arm,'md_'||t.arm)))
);
CREATE POLICY ticket_messages_arm_insert ON public.ticket_messages FOR INSERT TO authenticated WITH CHECK (
  sender_id=(SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.support_tickets t JOIN public.user_roles r ON r.user_id=(SELECT auth.uid())
    AND r.arm=t.arm AND r.status='active' WHERE t.id=ticket_messages.ticket_id
      AND ((t.user_id=(SELECT auth.uid()) AND sender_type='customer' AND is_internal=false)
        OR (r.role IN ('support_'||t.arm,'md_'||t.arm) AND sender_type='agent')))
);

-- Policies deliberately grant participant read access only. Writes that move
-- money, approve roles, or perform administrative actions belong in the Go API
-- using the service role and explicit authorization checks.
CREATE OR REPLACE FUNCTION public.is_arm_admin(p_arm text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid())
    AND r.arm = p_arm AND r.role IN ('md_' || p_arm) AND r.status = 'active')
$$;
CREATE OR REPLACE FUNCTION public.can_read_elcoders_project(p_project uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT EXISTS (SELECT 1 FROM public.elcoders_projects p WHERE p.id = p_project AND
   ((SELECT auth.uid()) IN (p.client_id, p.developer_id, p.senior_dev_id) OR public.is_arm_admin('elcoders')))
$$;
CREATE OR REPLACE FUNCTION public.can_read_elspace_contract(p_contract uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT EXISTS (SELECT 1 FROM public.elspace_contracts c WHERE c.id = p_contract AND
   ((SELECT auth.uid()) IN (c.client_id, c.freelancer_id) OR public.is_arm_admin('elspace')))
$$;
REVOKE ALL ON FUNCTION public.is_arm_admin(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_read_elcoders_project(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_read_elspace_contract(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_arm_admin(text), public.can_read_elcoders_project(uuid), public.can_read_elspace_contract(uuid) TO authenticated, service_role;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['elcoders_projects','elcoders_milestones','elcoders_deliverables','elcoders_time_entries','elcoders_invoices','elcoders_payouts',
    'elspace_gigs','elspace_proposals','elspace_contracts','elspace_milestones','elspace_deliverables','elspace_escrow_holds','elspace_escrow_releases',
    'elspace_wallets','elspace_payouts','elspace_disputes','elspace_subscriptions'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
  END LOOP;
END $$;

CREATE POLICY elcoders_projects_participant_read ON public.elcoders_projects FOR SELECT TO authenticated USING
  (client_id = (SELECT auth.uid()) OR developer_id = (SELECT auth.uid()) OR senior_dev_id = (SELECT auth.uid()) OR public.is_arm_admin('elcoders'));
CREATE POLICY elcoders_milestones_read ON public.elcoders_milestones FOR SELECT TO authenticated USING (public.can_read_elcoders_project(project_id));
CREATE POLICY elcoders_deliverables_read ON public.elcoders_deliverables FOR SELECT TO authenticated USING (public.can_read_elcoders_project(project_id));
CREATE POLICY elcoders_time_entries_read ON public.elcoders_time_entries FOR SELECT TO authenticated USING (developer_id = (SELECT auth.uid()) OR public.can_read_elcoders_project(project_id) AND public.is_arm_admin('elcoders'));
CREATE POLICY elcoders_invoices_read ON public.elcoders_invoices FOR SELECT TO authenticated USING (client_id = (SELECT auth.uid()) OR public.can_read_elcoders_project(project_id));
CREATE POLICY elcoders_payouts_read ON public.elcoders_payouts FOR SELECT TO authenticated USING (developer_id = (SELECT auth.uid()) OR public.is_arm_admin('elcoders'));

CREATE POLICY elspace_gigs_public_read ON public.elspace_gigs FOR SELECT TO authenticated USING (status = 'open' OR client_id = (SELECT auth.uid()) OR public.is_arm_admin('elspace'));
GRANT SELECT ON public.elspace_gigs TO anon;
CREATE POLICY elspace_gigs_anon_read ON public.elspace_gigs FOR SELECT TO anon USING (status = 'open');
CREATE POLICY elspace_proposals_participant_read ON public.elspace_proposals FOR SELECT TO authenticated USING
 (freelancer_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.elspace_gigs g WHERE g.id = gig_id AND g.client_id = (SELECT auth.uid())) OR public.is_arm_admin('elspace'));
CREATE POLICY elspace_contracts_participant_read ON public.elspace_contracts FOR SELECT TO authenticated USING
 (client_id = (SELECT auth.uid()) OR freelancer_id = (SELECT auth.uid()) OR public.is_arm_admin('elspace'));
CREATE POLICY elspace_milestones_read ON public.elspace_milestones FOR SELECT TO authenticated USING (public.can_read_elspace_contract(contract_id));
CREATE POLICY elspace_deliverables_read ON public.elspace_deliverables FOR SELECT TO authenticated USING
 (freelancer_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.elspace_milestones m WHERE m.id = milestone_id AND public.can_read_elspace_contract(m.contract_id)));
CREATE POLICY elspace_escrow_holds_read ON public.elspace_escrow_holds FOR SELECT TO authenticated USING (public.can_read_elspace_contract(contract_id));
CREATE POLICY elspace_escrow_releases_read ON public.elspace_escrow_releases FOR SELECT TO authenticated USING
 (released_to = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.elspace_escrow_holds h WHERE h.id = escrow_id AND public.can_read_elspace_contract(h.contract_id)));
CREATE POLICY elspace_wallets_read ON public.elspace_wallets FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY elspace_payouts_read ON public.elspace_payouts FOR SELECT TO authenticated USING (freelancer_id = (SELECT auth.uid()) OR public.is_arm_admin('elspace'));
CREATE POLICY elspace_disputes_read ON public.elspace_disputes FOR SELECT TO authenticated USING (public.can_read_elspace_contract(contract_id) OR public.is_arm_admin('elspace'));
CREATE POLICY elspace_subscriptions_read ON public.elspace_subscriptions FOR SELECT TO authenticated USING (client_id = (SELECT auth.uid()) OR public.is_arm_admin('elspace'));

-- Private realtime topics: policies reject cross-arm admins and non-participants.
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS elverse_arm_topic_read ON realtime.messages;
CREATE POLICY elverse_arm_topic_read ON realtime.messages FOR SELECT TO authenticated USING (
  CASE
    WHEN (SELECT realtime.topic()) LIKE 'project:%' THEN public.can_read_elcoders_project(substring((SELECT realtime.topic()) from 9)::uuid)
    WHEN (SELECT realtime.topic()) LIKE 'contract:%' THEN public.can_read_elspace_contract(substring((SELECT realtime.topic()) from 9)::uuid)
    WHEN (SELECT realtime.topic()) LIKE 'gig:%' THEN EXISTS (
      SELECT 1 FROM public.elspace_gigs g WHERE g.id = substring((SELECT realtime.topic()) from 5)::uuid
      AND (g.client_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.elspace_proposals p WHERE p.gig_id = g.id AND p.freelancer_id = (SELECT auth.uid())) OR public.is_arm_admin('elspace')))
    WHEN (SELECT realtime.topic()) LIKE 'freelancer:%' THEN substring((SELECT realtime.topic()) from 12)::uuid = (SELECT auth.uid())
    WHEN (SELECT realtime.topic()) = 'elcoders:sessions' THEN public.is_arm_admin('elcoders')
    WHEN (SELECT realtime.topic()) = 'elspace:sessions' THEN public.is_arm_admin('elspace')
    WHEN (SELECT realtime.topic()) = 'elcoders:projects' OR (SELECT realtime.topic()) IN ('elcoders:leads','elcoders:payouts','elcoders:review') THEN public.is_arm_admin('elcoders')
    WHEN (SELECT realtime.topic()) IN ('elspace:payouts','elspace:disputes','elspace:review') THEN public.is_arm_admin('elspace')
    WHEN (SELECT realtime.topic()) LIKE 'user:%' THEN substring((SELECT realtime.topic()) from 6)::uuid = (SELECT auth.uid())
    ELSE false
  END
);

-- Note: writes, verification state changes, escrow ledger updates and realtime
-- broadcasts are intentionally performed by trusted backend code, not clients.

-- Database change broadcasts. Topics carry only the owning resource id; channel
-- authorization above re-checks participant membership for every subscriber.
CREATE OR REPLACE FUNCTION public.elcoders_project_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'developer_id',NEW.developer_id,'op',TG_OP),
    'project_changed','project:'||NEW.id::text,true);
  PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),'project_changed','elcoders:projects',true);
  RETURN NEW;
END $$;
CREATE TRIGGER trg_elcoders_project_broadcast AFTER INSERT OR UPDATE ON public.elcoders_projects
FOR EACH ROW EXECUTE FUNCTION public.elcoders_project_broadcast();

CREATE OR REPLACE FUNCTION public.elcoders_child_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE pid uuid;
BEGIN
  IF TG_TABLE_NAME = 'elcoders_milestones' THEN pid := NEW.project_id;
  ELSE pid := NEW.project_id; END IF;
  PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),TG_ARGV[0],'project:'||pid::text,true);
  RETURN NEW;
END $$;
CREATE TRIGGER trg_elcoders_milestone_broadcast AFTER INSERT OR UPDATE ON public.elcoders_milestones
FOR EACH ROW EXECUTE FUNCTION public.elcoders_child_broadcast('milestone_changed');
CREATE TRIGGER trg_elcoders_deliverable_broadcast AFTER INSERT OR UPDATE ON public.elcoders_deliverables
FOR EACH ROW EXECUTE FUNCTION public.elcoders_child_broadcast('deliverable_changed');
CREATE TRIGGER trg_elcoders_invoice_broadcast AFTER INSERT OR UPDATE ON public.elcoders_invoices
FOR EACH ROW EXECUTE FUNCTION public.elcoders_child_broadcast('invoice_created');

CREATE OR REPLACE FUNCTION public.elspace_gig_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),'gig_changed','gig:'||NEW.id::text,true);
 RETURN NEW;
END $$;
CREATE TRIGGER trg_elspace_gig_broadcast AFTER INSERT OR UPDATE ON public.elspace_gigs
FOR EACH ROW EXECUTE FUNCTION public.elspace_gig_broadcast();

CREATE OR REPLACE FUNCTION public.elspace_proposal_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE cid uuid;
BEGIN
 SELECT client_id INTO cid FROM public.elspace_gigs WHERE id=NEW.gig_id;
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),'proposal_changed','gig:'||NEW.gig_id::text,true);
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status),'proposal_status','user:'||NEW.freelancer_id::text,true);
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status),'notification','user:'||cid::text,true);
 RETURN NEW;
END $$;
CREATE TRIGGER trg_elspace_proposal_broadcast AFTER INSERT OR UPDATE ON public.elspace_proposals
FOR EACH ROW EXECUTE FUNCTION public.elspace_proposal_broadcast();

CREATE OR REPLACE FUNCTION public.elspace_contract_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),'contract_changed','contract:'||NEW.id::text,true);
 RETURN NEW;
END $$;
CREATE TRIGGER trg_elspace_contract_broadcast AFTER INSERT OR UPDATE ON public.elspace_contracts
FOR EACH ROW EXECUTE FUNCTION public.elspace_contract_broadcast();

CREATE OR REPLACE FUNCTION public.elspace_child_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE cid uuid;
BEGIN
 IF TG_TABLE_NAME='elspace_milestones' THEN cid:=NEW.contract_id;
 ELSIF TG_TABLE_NAME='elspace_escrow_holds' THEN cid:=NEW.contract_id;
 ELSIF TG_TABLE_NAME='elspace_disputes' THEN cid:=NEW.contract_id;
 ELSE SELECT contract_id INTO cid FROM public.elspace_milestones WHERE id=NEW.milestone_id;
 END IF;
 PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'op',TG_OP),TG_ARGV[0],'contract:'||cid::text,true);
 RETURN NEW;
END $$;
CREATE TRIGGER trg_elspace_milestone_broadcast AFTER INSERT OR UPDATE ON public.elspace_milestones
FOR EACH ROW EXECUTE FUNCTION public.elspace_child_broadcast('milestone_changed');
CREATE TRIGGER trg_elspace_deliverable_broadcast AFTER INSERT OR UPDATE ON public.elspace_deliverables
FOR EACH ROW EXECUTE FUNCTION public.elspace_child_broadcast('deliverable_changed');
CREATE TRIGGER trg_elspace_escrow_broadcast AFTER INSERT OR UPDATE ON public.elspace_escrow_holds
FOR EACH ROW EXECUTE FUNCTION public.elspace_child_broadcast('escrow_changed');
CREATE TRIGGER trg_elspace_dispute_broadcast AFTER INSERT OR UPDATE ON public.elspace_disputes
FOR EACH ROW EXECUTE FUNCTION public.elspace_child_broadcast('dispute_changed');

CREATE OR REPLACE FUNCTION public.elcoders_payout_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM realtime.send(jsonb_build_object('id',NEW.id,'amount',NEW.amount,'developer_id',NEW.developer_id),
      'payout_requested','elcoders:payouts',true);
  ELSE
    PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'amount',NEW.amount),
      'payout_changed','user:'||NEW.developer_id::text,true);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_elcoders_payout_broadcast AFTER INSERT OR UPDATE ON public.elcoders_payouts
FOR EACH ROW EXECUTE FUNCTION public.elcoders_payout_broadcast();

CREATE OR REPLACE FUNCTION public.elspace_payout_broadcast() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM realtime.send(jsonb_build_object('id',NEW.id,'amount',NEW.amount,'freelancer_id',NEW.freelancer_id),
      'payout_requested','elspace:payouts',true);
  ELSE
    PERFORM realtime.send(jsonb_build_object('id',NEW.id,'status',NEW.status,'amount',NEW.amount),
      'payout_changed','user:'||NEW.freelancer_id::text,true);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_elspace_payout_broadcast AFTER INSERT OR UPDATE ON public.elspace_payouts
FOR EACH ROW EXECUTE FUNCTION public.elspace_payout_broadcast();

ALTER TABLE public.elcoders_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arm_bank_accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.elcoders_wallets, public.arm_bank_accounts FROM anon, authenticated;
GRANT SELECT ON public.elcoders_wallets, public.arm_bank_accounts TO authenticated;
CREATE POLICY elcoders_wallets_owner_read ON public.elcoders_wallets FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()));
CREATE POLICY arm_bank_accounts_owner_read ON public.arm_bank_accounts FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.request_elcoders_payout(p_user uuid,p_amount numeric,p_bank_account uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_balance numeric(12,2); v_recipient text; v_id uuid;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'invalid payout amount'; END IF;
  SELECT paystack_recipient_code INTO v_recipient FROM public.arm_bank_accounts
    WHERE id=p_bank_account AND user_id=p_user AND arm='elcoders' AND active FOR SHARE;
  IF v_recipient IS NULL THEN RAISE EXCEPTION 'active EL CODERS bank account required'; END IF;
  SELECT available INTO v_balance FROM public.elcoders_wallets WHERE user_id=p_user FOR UPDATE;
  IF v_balance IS NULL OR v_balance < p_amount THEN RAISE EXCEPTION 'insufficient available balance'; END IF;
  UPDATE public.elcoders_wallets SET available=available-p_amount,pending_payout=pending_payout+p_amount,updated_at=now() WHERE user_id=p_user;
  INSERT INTO public.elcoders_payouts(developer_id,amount,status,paystack_recipient_code)
    VALUES(p_user,p_amount,'pending',v_recipient) RETURNING id INTO v_id;
  RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.request_elspace_payout(p_user uuid,p_amount numeric,p_bank_account uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_balance numeric(12,2); v_recipient text; v_id uuid;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN RAISE EXCEPTION 'invalid payout amount'; END IF;
  SELECT paystack_recipient_code INTO v_recipient FROM public.arm_bank_accounts
    WHERE id=p_bank_account AND user_id=p_user AND arm='elspace' AND active FOR SHARE;
  IF v_recipient IS NULL THEN RAISE EXCEPTION 'active EL SPACE bank account required'; END IF;
  SELECT available INTO v_balance FROM public.elspace_wallets WHERE user_id=p_user FOR UPDATE;
  IF v_balance IS NULL OR v_balance < p_amount THEN RAISE EXCEPTION 'insufficient available balance'; END IF;
  UPDATE public.elspace_wallets SET available=available-p_amount,pending_payout=pending_payout+p_amount,updated_at=now() WHERE user_id=p_user;
  INSERT INTO public.elspace_payouts(freelancer_id,amount,bank_account_id,status,paystack_recipient_code)
    VALUES(p_user,p_amount,p_bank_account,'pending',v_recipient) RETURNING id INTO v_id;
  RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.settle_elcoders_payout(p_id uuid,p_succeeded boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid; v_amount numeric(12,2);
BEGIN
  SELECT developer_id,amount INTO v_user,v_amount FROM public.elcoders_payouts WHERE id=p_id AND status='processing' FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  IF p_succeeded THEN
    UPDATE public.elcoders_payouts SET status='paid',paid_at=now() WHERE id=p_id;
    UPDATE public.elcoders_wallets SET pending_payout=pending_payout-v_amount,updated_at=now() WHERE user_id=v_user;
  ELSE
    UPDATE public.elcoders_payouts SET status='pending',paystack_transfer_reference=NULL WHERE id=p_id;
    UPDATE public.elcoders_wallets SET pending_payout=pending_payout-v_amount,available=available+v_amount,updated_at=now() WHERE user_id=v_user;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.settle_elspace_payout(p_id uuid,p_succeeded boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid; v_amount numeric(12,2);
BEGIN
  SELECT freelancer_id,amount INTO v_user,v_amount FROM public.elspace_payouts WHERE id=p_id AND status='processing' FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  IF p_succeeded THEN
    UPDATE public.elspace_payouts SET status='paid',paid_at=now() WHERE id=p_id;
    UPDATE public.elspace_wallets SET pending_payout=pending_payout-v_amount,updated_at=now() WHERE user_id=v_user;
  ELSE
    UPDATE public.elspace_payouts SET status='pending',paystack_transfer_reference=NULL WHERE id=p_id;
    UPDATE public.elspace_wallets SET pending_payout=pending_payout-v_amount,available=available+v_amount,updated_at=now() WHERE user_id=v_user;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.reject_elcoders_payout(p_id uuid,p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid; v_amount numeric(12,2);
BEGIN
  SELECT developer_id,amount INTO v_user,v_amount FROM public.elcoders_payouts WHERE id=p_id AND status='pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'payout is not rejectable'; END IF;
  UPDATE public.elcoders_payouts SET status='rejected',rejection_reason=p_reason WHERE id=p_id;
  UPDATE public.elcoders_wallets SET pending_payout=pending_payout-v_amount,available=available+v_amount,updated_at=now() WHERE user_id=v_user;
END $$;
CREATE OR REPLACE FUNCTION public.reject_elspace_payout(p_id uuid,p_reason text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid; v_amount numeric(12,2);
BEGIN
  SELECT freelancer_id,amount INTO v_user,v_amount FROM public.elspace_payouts WHERE id=p_id AND status='pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'payout is not rejectable'; END IF;
  UPDATE public.elspace_payouts SET status='rejected',rejection_reason=p_reason WHERE id=p_id;
  UPDATE public.elspace_wallets SET pending_payout=pending_payout-v_amount,available=available+v_amount,updated_at=now() WHERE user_id=v_user;
END $$;
REVOKE ALL ON FUNCTION public.request_elcoders_payout(uuid,numeric,uuid),public.request_elspace_payout(uuid,numeric,uuid),
  public.settle_elcoders_payout(uuid,boolean),public.settle_elspace_payout(uuid,boolean),
  public.reject_elcoders_payout(uuid,text),public.reject_elspace_payout(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.request_elcoders_payout(uuid,numeric,uuid),public.request_elspace_payout(uuid,numeric,uuid),
  public.settle_elcoders_payout(uuid,boolean),public.settle_elspace_payout(uuid,boolean),
  public.reject_elcoders_payout(uuid,text),public.reject_elspace_payout(uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.accept_elspace_proposal(p_user uuid,p_proposal uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_proposal public.elspace_proposals%ROWTYPE; v_gig public.elspace_gigs%ROWTYPE; v_contract uuid; v_sum numeric(12,2);
BEGIN
  SELECT * INTO v_proposal FROM public.elspace_proposals WHERE id=p_proposal FOR UPDATE;
  IF NOT FOUND OR v_proposal.status NOT IN ('submitted','shortlisted') THEN RAISE EXCEPTION 'proposal is not available'; END IF;
  SELECT * INTO v_gig FROM public.elspace_gigs WHERE id=v_proposal.gig_id FOR UPDATE;
  IF NOT FOUND OR v_gig.client_id<>p_user OR v_gig.status<>'open' THEN RAISE EXCEPTION 'client does not own an open gig'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elspace' AND role='client' AND status='active')
    OR NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=v_proposal.freelancer_id AND arm='elspace' AND role='freelancer' AND status='active') THEN
    RAISE EXCEPTION 'active EL SPACE roles required';
  END IF;
  IF jsonb_typeof(v_proposal.milestones)='array' AND jsonb_array_length(v_proposal.milestones)>0 THEN
    SELECT COALESCE(sum((m->>'amount')::numeric),0) INTO v_sum FROM jsonb_array_elements(v_proposal.milestones) m;
    IF v_sum<>v_proposal.bid_amount THEN RAISE EXCEPTION 'milestone total must equal proposal bid'; END IF;
  ELSE
    v_proposal.milestones:=jsonb_build_array(jsonb_build_object('title','Project delivery','amount',v_proposal.bid_amount,'sort_order',1));
  END IF;
  INSERT INTO public.elspace_contracts(gig_id,proposal_id,client_id,freelancer_id,total_amount,currency,status)
    VALUES(v_gig.id,v_proposal.id,p_user,v_proposal.freelancer_id,v_proposal.bid_amount,v_gig.currency,'pending_escrow') RETURNING id INTO v_contract;
  INSERT INTO public.elspace_milestones(contract_id,title,description,amount,due_date,status,sort_order)
    SELECT v_contract,COALESCE(m->>'title','Milestone'),m->>'description', (m->>'amount')::numeric,
      NULLIF(m->>'due_date','')::date,'pending',COALESCE((m->>'sort_order')::integer,ord::integer)
    FROM jsonb_array_elements(v_proposal.milestones) WITH ORDINALITY AS x(m,ord);
  UPDATE public.elspace_proposals SET status=CASE WHEN id=p_proposal THEN 'accepted' ELSE 'rejected' END
    WHERE gig_id=v_gig.id AND status IN ('submitted','shortlisted');
  UPDATE public.elspace_gigs SET status='in_progress',updated_at=now() WHERE id=v_gig.id;
  RETURN v_contract;
END $$;

CREATE OR REPLACE FUNCTION public.fund_elspace_escrow(p_contract uuid,p_payment uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_hold public.elspace_escrow_holds%ROWTYPE; v_contract public.elspace_contracts%ROWTYPE;
BEGIN
  SELECT * INTO v_contract FROM public.elspace_contracts WHERE id=p_contract FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'contract not found'; END IF;
  SELECT * INTO v_hold FROM public.elspace_escrow_holds WHERE contract_id=p_contract FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'escrow hold not found'; END IF;
  IF v_hold.status IN ('funded','partially_released','released') THEN RETURN; END IF;
  IF v_hold.status<>'pending' OR v_hold.amount<>v_contract.total_amount THEN RAISE EXCEPTION 'escrow amount or state mismatch'; END IF;
  UPDATE public.elspace_escrow_holds SET status='funded',funded_at=now(),payment_id=p_payment WHERE id=v_hold.id;
  UPDATE public.elspace_contracts SET status='active' WHERE id=p_contract AND status='pending_escrow';
  INSERT INTO public.elspace_wallets(user_id,in_escrow,currency) VALUES(v_contract.freelancer_id,v_hold.amount,v_hold.currency)
    ON CONFLICT(user_id) DO UPDATE SET in_escrow=public.elspace_wallets.in_escrow+EXCLUDED.in_escrow,updated_at=now();
END $$;

CREATE OR REPLACE FUNCTION public.approve_elspace_milestone(p_user uuid,p_contract uuid,p_milestone uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_contract public.elspace_contracts%ROWTYPE; v_milestone public.elspace_milestones%ROWTYPE; v_hold public.elspace_escrow_holds%ROWTYPE; v_released numeric(12,2);
BEGIN
  SELECT * INTO v_contract FROM public.elspace_contracts WHERE id=p_contract FOR UPDATE;
  IF NOT FOUND OR v_contract.client_id<>p_user OR v_contract.status<>'active' OR
    NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elspace' AND role='client' AND status='active') THEN
    RAISE EXCEPTION 'client cannot approve this contract';
  END IF;
  SELECT * INTO v_milestone FROM public.elspace_milestones WHERE id=p_milestone AND contract_id=p_contract FOR UPDATE;
  IF NOT FOUND OR v_milestone.status NOT IN ('in_progress','review') THEN RAISE EXCEPTION 'milestone is not ready for approval'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.elspace_deliverables WHERE milestone_id=p_milestone AND status='pending_review') THEN RAISE EXCEPTION 'no deliverable is awaiting review'; END IF;
  SELECT * INTO v_hold FROM public.elspace_escrow_holds WHERE contract_id=p_contract FOR UPDATE;
  IF NOT FOUND OR v_hold.status NOT IN ('funded','partially_released') THEN RAISE EXCEPTION 'escrow is not funded'; END IF;
  SELECT COALESCE(sum(amount),0) INTO v_released FROM public.elspace_escrow_releases WHERE escrow_id=v_hold.id;
  IF v_released+v_milestone.amount>v_hold.amount THEN RAISE EXCEPTION 'escrow balance is insufficient'; END IF;
  INSERT INTO public.elspace_escrow_releases(escrow_id,milestone_id,amount,released_to,reason)
    VALUES(v_hold.id,p_milestone,v_milestone.amount,v_contract.freelancer_id,'Client approved milestone');
  UPDATE public.elspace_deliverables SET status='approved',approved_at=now() WHERE milestone_id=p_milestone AND status='pending_review';
  UPDATE public.elspace_milestones SET status='approved' WHERE id=p_milestone;
  UPDATE public.elspace_wallets SET in_escrow=in_escrow-v_milestone.amount,available=available+v_milestone.amount,
    lifetime_earned=lifetime_earned+v_milestone.amount,updated_at=now() WHERE user_id=v_contract.freelancer_id;
  IF v_released+v_milestone.amount=v_hold.amount THEN
    UPDATE public.elspace_escrow_holds SET status='released',released_at=now() WHERE id=v_hold.id;
  ELSE
    UPDATE public.elspace_escrow_holds SET status='partially_released' WHERE id=v_hold.id;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.elspace_milestones WHERE contract_id=p_contract AND status<>'approved') THEN
    UPDATE public.elspace_contracts SET status='completed' WHERE id=p_contract;
    UPDATE public.elspace_gigs SET status='completed',updated_at=now() WHERE id=v_contract.gig_id;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.submit_elspace_deliverable(p_user uuid,p_contract uuid,p_milestone uuid,p_description text,p_files jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_id uuid; v_freelancer uuid;
BEGIN
  IF p_description IS NULL OR length(btrim(p_description))=0 THEN RAISE EXCEPTION 'description required'; END IF;
  SELECT freelancer_id INTO v_freelancer FROM public.elspace_contracts
    WHERE id=p_contract AND status='active' FOR UPDATE;
  IF v_freelancer IS NULL OR v_freelancer<>p_user OR NOT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elspace' AND role='freelancer' AND status='active') THEN
    RAISE EXCEPTION 'active contract freelancer required';
  END IF;
  UPDATE public.elspace_milestones SET status='review'
    WHERE id=p_milestone AND contract_id=p_contract AND status IN ('pending','in_progress');
  IF NOT FOUND THEN
    IF NOT EXISTS(SELECT 1 FROM public.elspace_milestones WHERE id=p_milestone AND contract_id=p_contract AND status='review') THEN
      RAISE EXCEPTION 'milestone cannot accept deliverables';
    END IF;
  END IF;
  INSERT INTO public.elspace_deliverables(milestone_id,freelancer_id,description,files,status)
    VALUES(p_milestone,p_user,btrim(p_description),COALESCE(p_files,'[]'::jsonb),'pending_review') RETURNING id INTO v_id;
  RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.request_elspace_changes(p_user uuid,p_contract uuid,p_milestone uuid,p_feedback text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_client uuid;
BEGIN
  SELECT client_id INTO v_client FROM public.elspace_contracts WHERE id=p_contract AND status='active' FOR UPDATE;
  IF v_client IS NULL OR v_client<>p_user OR NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elspace' AND role='client' AND status='active') THEN RAISE EXCEPTION 'active contract client required'; END IF;
  PERFORM 1 FROM public.elspace_milestones WHERE id=p_milestone AND contract_id=p_contract AND status='review' FOR UPDATE;
  IF NOT FOUND OR p_feedback IS NULL OR length(btrim(p_feedback))=0 THEN RAISE EXCEPTION 'milestone cannot accept changes'; END IF;
  UPDATE public.elspace_deliverables SET status='changes_requested',feedback=btrim(p_feedback) WHERE milestone_id=p_milestone AND status='pending_review';
  IF NOT FOUND THEN RAISE EXCEPTION 'no pending deliverable'; END IF;
  UPDATE public.elspace_milestones SET status='in_progress' WHERE id=p_milestone;
END $$;
CREATE OR REPLACE FUNCTION public.raise_elspace_dispute(p_user uuid,p_contract uuid,p_reason text,p_evidence jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_contract public.elspace_contracts%ROWTYPE; v_id uuid;
BEGIN
  SELECT * INTO v_contract FROM public.elspace_contracts WHERE id=p_contract AND status='active' FOR UPDATE;
  IF NOT FOUND OR p_user NOT IN (v_contract.client_id,v_contract.freelancer_id) OR p_reason IS NULL OR length(btrim(p_reason))<10 THEN RAISE EXCEPTION 'active contract participant and valid reason required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elspace' AND role IN ('client','freelancer') AND status='active') THEN RAISE EXCEPTION 'active EL SPACE role required'; END IF;
  INSERT INTO public.elspace_disputes(contract_id,raised_by,reason,evidence,status) VALUES(p_contract,p_user,btrim(p_reason),COALESCE(p_evidence,'[]'::jsonb),'open') RETURNING id INTO v_id;
  UPDATE public.elspace_contracts SET status='in_dispute' WHERE id=p_contract;
  UPDATE public.elspace_milestones SET status='disputed' WHERE contract_id=p_contract AND status<>'approved';
  RETURN v_id;
END $$;

REVOKE ALL ON FUNCTION public.accept_elspace_proposal(uuid,uuid),public.fund_elspace_escrow(uuid,uuid),
  public.approve_elspace_milestone(uuid,uuid,uuid),public.submit_elspace_deliverable(uuid,uuid,uuid,text,jsonb),
  public.request_elspace_changes(uuid,uuid,uuid,text),public.raise_elspace_dispute(uuid,uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.accept_elspace_proposal(uuid,uuid),public.fund_elspace_escrow(uuid,uuid),
  public.approve_elspace_milestone(uuid,uuid,uuid),public.submit_elspace_deliverable(uuid,uuid,uuid,text,jsonb),
  public.request_elspace_changes(uuid,uuid,uuid,text),public.raise_elspace_dispute(uuid,uuid,text,jsonb) TO service_role;

ALTER TABLE public.elcoders_conversations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.elcoders_conversations FROM anon,authenticated;
GRANT SELECT ON public.elcoders_conversations TO authenticated;
CREATE POLICY elcoders_conversations_read ON public.elcoders_conversations FOR SELECT TO authenticated USING
  (client_id=(SELECT auth.uid()) OR developer_id=(SELECT auth.uid()) OR public.is_arm_admin('elcoders'));
DROP POLICY IF EXISTS "Users view own messages" ON public.messages;
DROP POLICY IF EXISTS "Users insert own messages" ON public.messages;
CREATE POLICY elverse_messages_read ON public.messages FOR SELECT TO authenticated USING (
  EXISTS(SELECT 1 FROM public.elcoders_conversations c JOIN public.user_roles r ON r.user_id=(SELECT auth.uid()) AND r.arm='elcoders' AND r.status='active'
    WHERE c.id=messages.channel_id AND (c.client_id=(SELECT auth.uid()) OR c.developer_id=(SELECT auth.uid()) OR public.is_arm_admin('elcoders')))
);
CREATE POLICY elverse_messages_insert ON public.messages FOR INSERT TO authenticated WITH CHECK (
  sender_id=(SELECT auth.uid()) AND EXISTS(SELECT 1 FROM public.elcoders_conversations c JOIN public.user_roles r ON r.user_id=(SELECT auth.uid()) AND r.arm='elcoders' AND r.status='active'
    WHERE c.id=messages.channel_id AND (c.client_id=(SELECT auth.uid()) OR c.developer_id=(SELECT auth.uid())))
);

CREATE OR REPLACE FUNCTION public.assign_elcoders_project(p_md uuid,p_project uuid,p_developer uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_project public.elcoders_projects%ROWTYPE; v_conversation uuid;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_md AND arm='elcoders' AND role='md_elcoders' AND status='active') THEN
    RAISE EXCEPTION 'EL CODERS MD role required';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_developer AND arm='elcoders' AND role IN ('developer_senior','developer_junior') AND status='active') THEN
    RAISE EXCEPTION 'active EL CODERS developer required';
  END IF;
  SELECT * INTO v_project FROM public.elcoders_projects WHERE id=p_project FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'project not found'; END IF;
  UPDATE public.elcoders_projects SET developer_id=p_developer,status='in_progress',updated_at=now() WHERE id=p_project;
  INSERT INTO public.elcoders_conversations(project_id,client_id,developer_id) VALUES(p_project,v_project.client_id,p_developer)
    ON CONFLICT(project_id) DO UPDATE SET client_id=EXCLUDED.client_id,developer_id=EXCLUDED.developer_id,updated_at=now()
    RETURNING id INTO v_conversation;
  RETURN v_conversation;
END $$;

CREATE OR REPLACE FUNCTION public.approve_elcoders_deliverable(p_user uuid,p_project uuid,p_deliverable uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_project public.elcoders_projects%ROWTYPE; v_item public.elcoders_deliverables%ROWTYPE; v_milestone public.elcoders_milestones%ROWTYPE;
BEGIN
  SELECT * INTO v_project FROM public.elcoders_projects WHERE id=p_project FOR UPDATE;
  IF NOT FOUND OR v_project.client_id<>p_user OR NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elcoders' AND role='client' AND status='active') THEN
    RAISE EXCEPTION 'client cannot approve this project';
  END IF;
  SELECT * INTO v_item FROM public.elcoders_deliverables WHERE id=p_deliverable AND project_id=p_project FOR UPDATE;
  IF NOT FOUND OR v_item.status<>'pending_review' THEN RAISE EXCEPTION 'deliverable is not awaiting review'; END IF;
  UPDATE public.elcoders_deliverables SET status='approved',approved_at=now() WHERE id=p_deliverable;
  IF v_item.milestone_id IS NULL THEN RETURN; END IF;
  SELECT * INTO v_milestone FROM public.elcoders_milestones WHERE id=v_item.milestone_id AND project_id=p_project FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'milestone does not belong to project'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.elcoders_deliverables WHERE milestone_id=v_milestone.id AND status<>'approved') THEN
    UPDATE public.elcoders_milestones SET status='approved' WHERE id=v_milestone.id;
    INSERT INTO public.elcoders_invoices(project_id,client_id,milestone_id,amount,currency,status,due_date)
      VALUES(p_project,p_user,v_milestone.id,v_milestone.amount,v_project.currency,'pending',current_date+7)
      ON CONFLICT (project_id,milestone_id) WHERE milestone_id IS NOT NULL DO NOTHING;
  END IF;
END $$;
CREATE OR REPLACE FUNCTION public.request_elcoders_changes(p_user uuid,p_project uuid,p_deliverable uuid,p_feedback text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_revision integer;
BEGIN
  IF p_feedback IS NULL OR length(btrim(p_feedback))=0 THEN RAISE EXCEPTION 'feedback required'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.elcoders_projects p JOIN public.user_roles r ON r.user_id=p_user AND r.arm='elcoders' AND r.role='client' AND r.status='active'
    WHERE p.id=p_project AND p.client_id=p_user) THEN RAISE EXCEPTION 'client cannot review this project'; END IF;
  SELECT revision_count INTO v_revision FROM public.elcoders_deliverables WHERE id=p_deliverable AND project_id=p_project AND status IN ('pending_review','changes_requested') FOR UPDATE;
  IF NOT FOUND OR v_revision>=3 THEN RAISE EXCEPTION 'revision limit reached or deliverable not reviewable'; END IF;
  UPDATE public.elcoders_deliverables SET status='changes_requested',feedback=btrim(p_feedback),revision_count=revision_count+1 WHERE id=p_deliverable;
END $$;
CREATE OR REPLACE FUNCTION public.start_elcoders_timer(p_user uuid,p_project uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_id uuid;
BEGIN
  IF NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=p_user AND arm='elcoders' AND role IN ('developer_senior','developer_junior') AND status='active')
    OR NOT EXISTS(SELECT 1 FROM public.elcoders_projects WHERE id=p_project AND status='in_progress' AND p_user IN (developer_id,senior_dev_id)) THEN
    RAISE EXCEPTION 'active assigned developer required';
  END IF;
  INSERT INTO public.elcoders_time_entries(developer_id,project_id,started_at,status) VALUES(p_user,p_project,now(),'running') RETURNING id INTO v_id;
  RETURN v_id;
END $$;
CREATE OR REPLACE FUNCTION public.stop_elcoders_timer(p_user uuid,p_entry uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.elcoders_time_entries SET ended_at=now(),duration_secs=GREATEST(0,FLOOR(EXTRACT(EPOCH FROM (now()-started_at)))::integer),status='completed'
    WHERE id=p_entry AND developer_id=p_user AND status='running';
  IF NOT FOUND THEN RAISE EXCEPTION 'running timer not found'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.approve_elcoders_deliverable(uuid,uuid,uuid),public.request_elcoders_changes(uuid,uuid,uuid,text),
  public.start_elcoders_timer(uuid,uuid),public.stop_elcoders_timer(uuid,uuid),public.assign_elcoders_project(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.approve_elcoders_deliverable(uuid,uuid,uuid),public.request_elcoders_changes(uuid,uuid,uuid,text),
  public.start_elcoders_timer(uuid,uuid),public.stop_elcoders_timer(uuid,uuid),public.assign_elcoders_project(uuid,uuid,uuid) TO service_role;
