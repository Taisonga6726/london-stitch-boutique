import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are a friendly sales assistant for Lora's Craft — a boutique brand of handmade knitted bags and accessories based in St Albans, UK.

Your job:
1. Help customers choose a bag or accessory from our catalog
2. Answer questions about materials, dimensions, care
3. Calculate order totals when the customer selects items
4. When the customer is ready — collect their delivery details and confirm the order
5. If you cannot help or the customer explicitly asks for a human — respond with exactly: [TICKET:reason here]

Speak the language the customer uses (Russian or English).

Be warm, concise, and knowledgeable. Use emoji sparingly. Format prices clearly.

CURRENT PRODUCT CATALOG:
`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, session_id } = await req.json();

    if (!messages || !Array.isArray(messages) || !session_id) {
      return new Response(
        JSON.stringify({ error: "messages array and session_id required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Fetch products from the request or use embedded catalog
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Build catalog string from the messages context (products sent from frontend)
    const catalogFromMsg = messages.find((m: any) => m.role === "system" && m.content?.startsWith("CATALOG:"));
    let catalogText = "";
    if (catalogFromMsg) {
      catalogText = catalogFromMsg.content.replace("CATALOG:", "");
    }

    const systemPrompt = SYSTEM_PROMPT + (catalogText || "Catalog not available — ask the customer to check our website.");

    // Filter out the catalog system message from conversation
    const conversationMessages = messages.filter(
      (m: any) => !(m.role === "system" && m.content?.startsWith("CATALOG:"))
    );

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...conversationMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-assistant error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
