alter table "public"."users" add column "is_onboarded_to_referral_rewards" boolean
 not null default 'false';
