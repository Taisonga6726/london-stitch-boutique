
-- Drop overly permissive policies on chat_sessions
DROP POLICY IF EXISTS "Anyone can read their own session by id" ON public.chat_sessions;
DROP POLICY IF EXISTS "Anyone can update chat sessions" ON public.chat_sessions;

-- Drop overly permissive policies on chat_messages
DROP POLICY IF EXISTS "Anyone can read chat messages" ON public.chat_messages;

-- Drop overly permissive policies on chat_tickets
DROP POLICY IF EXISTS "Anyone can read tickets" ON public.chat_tickets;
DROP POLICY IF EXISTS "Anyone can update tickets" ON public.chat_tickets;

-- chat_sessions: no public SELECT (PII protection), UPDATE only own session by id
-- Service role (edge functions) bypasses RLS and can read all data for admin

-- chat_messages: no public SELECT (admin reads via edge function)

-- chat_tickets: no public SELECT or UPDATE (admin reads via edge function)
