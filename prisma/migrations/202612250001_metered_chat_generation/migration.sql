BEGIN;
CREATE TABLE billing.free_weekly_usage (
 environment text NOT NULL CHECK(environment IN ('live','sandbox')),
 customer_id text NOT NULL, week_start date NOT NULL,
 used integer NOT NULL DEFAULT 0 CHECK(used BETWEEN 0 AND 5),
 PRIMARY KEY(environment,customer_id,week_start),
 FOREIGN KEY(environment,customer_id) REFERENCES billing.customers(environment,id)
);
-- Preserve any previously recorded free usage in its calendar week.
INSERT INTO billing.free_weekly_usage(environment,customer_id,week_start,used)
 SELECT environment,customer_id,date_trunc('week',day::timestamp)::date,least(5,sum(used))::int
 FROM billing.free_daily_usage GROUP BY environment,customer_id,date_trunc('week',day::timestamp)::date;
CREATE TABLE billing.free_weekly_reservations (
 environment text NOT NULL, id text NOT NULL CHECK(id ~ '^[a-f0-9]{64}$'),
 customer_id text NOT NULL, week_start date NOT NULL,
 status text NOT NULL DEFAULT 'reserved' CHECK(status IN ('reserved','completed','released')),
 created_at timestamptz NOT NULL DEFAULT now(), settled_at timestamptz,
 PRIMARY KEY(environment,id),
 FOREIGN KEY(environment,customer_id,week_start) REFERENCES billing.free_weekly_usage(environment,customer_id,week_start)
);

CREATE FUNCTION billing.reserve_weekly_generation(p_environment text,p_customer text,p_id text,p_now timestamptz)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE w date := date_trunc('week',p_now AT TIME ZONE 'UTC')::date; r billing.free_weekly_reservations%ROWTYPE; used_count integer;
BEGIN
 INSERT INTO billing.free_weekly_usage(environment,customer_id,week_start) VALUES(p_environment,p_customer,w) ON CONFLICT DO NOTHING;
 PERFORM 1 FROM billing.free_weekly_usage WHERE environment=p_environment AND customer_id=p_customer AND week_start=w FOR UPDATE;
 SELECT * INTO r FROM billing.free_weekly_reservations WHERE environment=p_environment AND id=p_id;
 IF FOUND THEN
  IF r.customer_id<>p_customer THEN RETURN 'mismatch'; END IF;
  RETURN r.status;
 END IF;
 SELECT used INTO used_count FROM billing.free_weekly_usage WHERE environment=p_environment AND customer_id=p_customer AND week_start=w;
 IF used_count>=5 THEN RETURN 'exhausted'; END IF;
 INSERT INTO billing.free_weekly_reservations(environment,id,customer_id,week_start,created_at) VALUES(p_environment,p_id,p_customer,w,p_now);
 UPDATE billing.free_weekly_usage SET used=used+1 WHERE environment=p_environment AND customer_id=p_customer AND week_start=w;
 RETURN 'created';
END $$;

CREATE FUNCTION billing.settle_weekly_generation(p_environment text,p_customer text,p_id text,p_success boolean,p_now timestamptz)
RETURNS text LANGUAGE plpgsql AS $$
DECLARE r billing.free_weekly_reservations%ROWTYPE;
BEGIN
 SELECT * INTO r FROM billing.free_weekly_reservations WHERE environment=p_environment AND id=p_id AND customer_id=p_customer;
 IF NOT FOUND THEN RETURN 'missing'; END IF;
 PERFORM 1 FROM billing.free_weekly_usage WHERE environment=p_environment AND customer_id=p_customer AND week_start=r.week_start FOR UPDATE;
 SELECT * INTO r FROM billing.free_weekly_reservations WHERE environment=p_environment AND id=p_id FOR UPDATE;
 IF r.status<>'reserved' THEN RETURN r.status; END IF;
 IF NOT p_success THEN
  UPDATE billing.free_weekly_usage SET used=used-1 WHERE environment=p_environment AND customer_id=p_customer AND week_start=r.week_start;
 END IF;
 UPDATE billing.free_weekly_reservations SET status=CASE WHEN p_success THEN 'completed' ELSE 'released' END,settled_at=p_now
 WHERE environment=p_environment AND id=p_id;
 RETURN CASE WHEN p_success THEN 'completed' ELSE 'released' END;
END $$;

CREATE FUNCTION app.start_metered_chat_generation(
 p_user text,p_chat uuid,p_request uuid,p_workflow text,p_title text,p_content text,p_context jsonb,
 p_environment text,p_owner text,p_reservation text,p_operation text)
RETURNS TABLE(state text,chat_id uuid,message_id uuid,answer text,answer_sources jsonb) LANGUAGE plpgsql AS $$
DECLARE claim record; customer text; result text; stamp timestamptz;
BEGIN
 IF p_operation NOT IN ('standard','premium','research') OR
    (p_workflow='research') IS DISTINCT FROM (p_operation='research') THEN
  RAISE EXCEPTION 'invalid generation operation' USING ERRCODE='P0400';
 END IF;
 SELECT * INTO claim FROM app.start_guarded_chat_generation(p_user,p_chat,p_request,p_workflow,p_title,p_content,p_context);
 IF claim.state='created' THEN
  stamp:=clock_timestamp();
  INSERT INTO billing.customers(environment,id,auth_user_id) VALUES(p_environment,p_owner,p_user)
    ON CONFLICT(environment,auth_user_id) DO NOTHING;
  SELECT id INTO STRICT customer FROM billing.customers WHERE environment=p_environment AND auth_user_id=p_user;
  -- A deleted chat cannot erase a hold or permit reuse across free/paid plans.
  IF EXISTS(SELECT 1 FROM billing.generation_reservations WHERE environment=p_environment AND id=p_reservation)
     OR EXISTS(SELECT 1 FROM billing.free_weekly_reservations WHERE environment=p_environment AND id=p_reservation)
     OR EXISTS(SELECT 1 FROM billing.free_generation_reservations WHERE environment=p_environment AND id=p_reservation) THEN
   RAISE EXCEPTION 'generation_already_reserved' USING ERRCODE='P0409';
  END IF;
  result:=billing.reserve_generation(p_environment,customer,p_reservation,p_operation,stamp);
  IF result='expired' THEN
   IF p_operation<>'standard' THEN RAISE EXCEPTION 'paid_plan_required' USING ERRCODE='P0402'; END IF;
   result:=billing.reserve_weekly_generation(p_environment,customer,p_reservation,stamp);
   IF result='exhausted' THEN RAISE EXCEPTION 'free_quota_exhausted' USING ERRCODE='P0427'; END IF;
  ELSIF result='exhausted' THEN
   RAISE EXCEPTION 'paid_allowance_exhausted' USING ERRCODE='P0402';
  END IF;
  IF result IS DISTINCT FROM 'created' THEN RAISE EXCEPTION 'generation_already_reserved' USING ERRCODE='P0409'; END IF;
 END IF;
 RETURN QUERY SELECT claim.state,claim.chat_id,claim.message_id,claim.answer,claim.answer_sources;
END $$;

CREATE FUNCTION app.finish_metered_chat_generation(
 p_user text,p_request uuid,p_success boolean,p_answer text,p_sources jsonb,p_environment text,p_reservation text)
RETURNS boolean LANGUAGE plpgsql AS $$
DECLARE customer text; result text; saved boolean; stamp timestamptz;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('generation-user:' || p_user,0));
 SELECT id INTO customer FROM billing.customers WHERE environment=p_environment AND auth_user_id=p_user;
 IF NOT FOUND THEN RETURN false; END IF;
 stamp:=clock_timestamp();
 IF EXISTS(SELECT 1 FROM billing.generation_reservations WHERE environment=p_environment AND customer_id=customer AND id=p_reservation) THEN
  result:=billing.settle_generation(p_environment,customer,p_reservation,p_success,stamp);
 ELSE
  result:=billing.settle_weekly_generation(p_environment,customer,p_reservation,p_success,stamp);
 END IF;
 IF result IS DISTINCT FROM (CASE WHEN p_success THEN 'completed' ELSE 'released' END) THEN RETURN false; END IF;
 -- Settle even if the chat was deleted; both changes commit together.
 saved:=app.finish_guarded_chat_generation(p_user,p_request,p_success,p_answer,p_sources);
 RETURN saved;
END $$;
REVOKE ALL ON billing.free_weekly_usage,billing.free_weekly_reservations FROM PUBLIC;
REVOKE ALL ON FUNCTION billing.reserve_weekly_generation(text,text,text,timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION billing.settle_weekly_generation(text,text,text,boolean,timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION app.start_metered_chat_generation(text,uuid,uuid,text,text,text,jsonb,text,text,text,text) FROM PUBLIC;
REVOKE ALL ON FUNCTION app.finish_metered_chat_generation(text,uuid,boolean,text,jsonb,text,text) FROM PUBLIC;
COMMIT;
