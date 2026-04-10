DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chat_sessions_status_check') THEN
    ALTER TABLE public.chat_sessions ADD CONSTRAINT chat_sessions_status_check CHECK (status IN ('active', 'closed'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chat_tickets_status_check') THEN
    ALTER TABLE public.chat_tickets ADD CONSTRAINT chat_tickets_status_check CHECK (status IN ('open', 'closed', 'resolved'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chat_sessions_phone_format') THEN
    ALTER TABLE public.chat_sessions ADD CONSTRAINT chat_sessions_phone_format CHECK (phone ~ '^[+0-9\s\-()]{3,30}$');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chat_messages_content_length') THEN
    ALTER TABLE public.chat_messages ADD CONSTRAINT chat_messages_content_length CHECK (length(content) <= 10000);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chat_sessions_name_length') THEN
    ALTER TABLE public.chat_sessions ADD CONSTRAINT chat_sessions_name_length CHECK (length(name) <= 200);
  END IF;
END $$;