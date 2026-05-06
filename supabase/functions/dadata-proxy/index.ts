import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const DADATA_API_KEY = Deno.env.get("DADATA_API_KEY") ?? "";
const DADATA_SECRET_KEY = Deno.env.get("DADATA_SECRET_KEY") ?? "";

const DADATA_SUGGESTIONS_URL = "https://suggestions.dadata.ru/suggestions/api/4_1/rs";
const DADATA_PARTY_URL = `${DADATA_SUGGESTIONS_URL}/findById/party`;
const DADATA_SUGGEST_PARTY_URL = `${DADATA_SUGGESTIONS_URL}/suggest/party`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const action = url.searchParams.get("action") ?? "suggest";

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    // Verify user is authenticated
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!DADATA_API_KEY) {
      return new Response(JSON.stringify({ error: "DaData API key not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Read body ONCE and reuse
    const body = await req.json();
    const query = body.query ?? body.inn ?? body.ogrn ?? "";
    const count = body.count ?? 10;
    const filters = body.filters ?? {};
    const branchType = body.branch_type ?? "";

    const dadataHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "Authorization": `Token ${DADATA_API_KEY}`,
    };
    if (DADATA_SECRET_KEY) {
      dadataHeaders["X-Secret"] = DADATA_SECRET_KEY;
    }

    let dadataUrl: string;
    let dadataBody: Record<string, unknown>;

    if (action === "findById") {
      dadataUrl = DADATA_PARTY_URL;
      dadataBody = { query };
      if (branchType) {
        dadataBody["branch_type"] = branchType;
      }
    } else {
      dadataUrl = DADATA_SUGGEST_PARTY_URL;
      dadataBody = { query, count };
      if (Object.keys(filters).length > 0) {
        dadataBody["filters"] = filters;
      }
    }

    const dadataResponse = await fetch(dadataUrl, {
      method: "POST",
      headers: dadataHeaders,
      body: JSON.stringify(dadataBody),
    });

    const data = await dadataResponse.json();

    return new Response(JSON.stringify(data), {
      status: dadataResponse.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
