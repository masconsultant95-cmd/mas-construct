import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.42.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get("Authorization")!;
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { action, email, password, userId, role } = body;

    // Check if requester is at least an admin
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    if (!roleData || !["super_admin", "admin"].includes(roleData.role)) {
      throw new Error("Unauthorized: Professional access required");
    }

    const isSuperAdmin = roleData.role === "super_admin";

    // 1. LIST ADMINS (Super Admin only)
    if (action === "list_admins") {
      if (!isSuperAdmin) throw new Error("Super Admin privileges required");
      const { data: { users }, error: uErr } = await adminClient.auth.admin.listUsers();
      if (uErr) throw uErr;
      const { data: roles } = await adminClient.from("user_roles").select("*");
      const admins = users.filter(u => roles?.some(r => r.user_id === u.id)).map(u => ({
        id: u.id,
        email: u.email,
        full_name: u.user_metadata?.full_name || null,
        roles: roles?.filter(r => r.user_id === u.id)
      }));
      return new Response(JSON.stringify({ admins }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 2. CREATE ADMIN (Super Admin only)
    if (action === "create_admin") {
      if (!isSuperAdmin) throw new Error("Super Admin privileges required");
      const { data, error } = await adminClient.auth.admin.createUser({
        email, password, email_confirm: true,
        user_metadata: { full_name: email.split("@")[0] }
      });
      if (error) throw error;
      await adminClient.from("user_roles").insert({ user_id: data.user.id, role: "admin" });
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 3. UPDATE ROLE (Super Admin only)
    if (action === "update_role") {
      if (!isSuperAdmin) throw new Error("Super Admin privileges required");
      const { error } = await adminClient.from("user_roles").update({ role }).eq("user_id", userId);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 4. DELETE ADMIN (Super Admin only)
    if (action === "delete_admin") {
      if (!isSuperAdmin) throw new Error("Super Admin privileges required");
      await adminClient.from("user_roles").delete().eq("user_id", userId);
      await adminClient.auth.admin.deleteUser(userId);
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 5. UPDATE PASSWORD (Super Admin only)
    if (action === "update_password") {
       if (!isSuperAdmin) throw new Error("Super Admin privileges required");
       const { error } = await adminClient.auth.admin.updateUserById(userId, { password });
       if (error) throw error;
       return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    throw new Error("Action not recognized");
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
