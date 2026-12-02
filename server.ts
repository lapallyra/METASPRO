import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const app = express();
const PORT = 3000;

// Lazy initialize Stripe
function getStripe(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return null;
  return new Stripe(secretKey, {
    apiVersion: "2023-10-16" as any,
  });
}

// Lazy initialize Supabase (with Service Role Key or fallback to public)
function getSupabaseAdmin() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

// Global in-memory storage fallback for simulation inside sandbox
// (Ensures state persists robustly during app container sessions)
const localUsersFile: any[] = [];
const localFamilyMembersList: any[] = [];

// Raw body parser for Stripe webhook validation
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

// Standard json/urlencoded body parsing for rest of APIs
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API ROUTES ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "active", stripeConfigured: !!process.env.STRIPE_SECRET_KEY });
});

// Create Stripe Checkout Session
app.post("/api/stripe/create-checkout", async (req, res) => {
  const { planType, billingCycle, userId, userEmail, userName } = req.body;

  if (!userId || !userEmail) {
    return res.status(400).json({ error: "Missing required parameters: userId and userEmail" });
  }

  const stripe = getStripe();
  
  // If Stripe is not configured, redirect to a mock sandbox payment page
  if (!stripe) {
    console.log("Stripe not configured. Redirecting to Sandbox checkout mockup.");
    const sandboxUrl = `/settings?sandbox_payment=true&planType=${planType}&billingCycle=${billingCycle}&userId=${userId}&userEmail=${encodeURIComponent(userEmail)}&userName=${encodeURIComponent(userName || "")}`;
    return res.json({ url: sandboxUrl, isSandbox: true });
  }

  try {
    let line_items: any[] = [];
    let mode: "subscription" | "payment" = "subscription";

    // Setup Stripe Price Configuration based on specifications
    if (planType === "premium") {
      if (billingCycle === "monthly") {
        line_items = [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: "Premium Mensal",
                description: "Tudo do Free + Planejamentos, Simulador, IA Financeira, Relatórios PDF e Exportação.",
              },
              unit_amount: 1990, // R$ 19.90
              recurring: { interval: "month" },
            },
            quantity: 1,
          },
        ];
        mode = "subscription";
      } else if (billingCycle === "yearly") {
        line_items = [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: "Premium Anual",
                description: "Tudo do Premium Individual com economia de + de 2 meses grátis.",
              },
              unit_amount: 18990, // R$ 189.90 (preco promocional)
              recurring: { interval: "year" },
            },
            quantity: 1,
          },
        ];
        mode = "subscription";
      } else if (billingCycle === "lifetime") {
        line_items = [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: "Premium Vitalício Individual",
                description: "Acesso permanente a todos os recursos Premium + Badge Membro Fundador.",
              },
              unit_amount: 45000, // R$ 450.00
            },
            quantity: 1,
          },
        ];
        mode = "payment";
      }
    } else if (planType === "family") {
      if (billingCycle === "monthly") {
        line_items = [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: "Família Mensal",
                description: "Tudo do Premium + Metas e Compromissos compartilhados + Painel Familiar para até 5 convidados.",
              },
              unit_amount: 3990, // R$ 39.90
              recurring: { interval: "month" },
            },
            quantity: 1,
          },
        ];
        mode = "subscription";
      } else if (billingCycle === "yearly") {
        line_items = [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: "Família Anual",
                description: "Plano Família completo com quase 3 meses de desconto.",
              },
              unit_amount: 35990, // R$ 359.90 (preco promocional)
              recurring: { interval: "year" },
            },
            quantity: 1,
          },
        ];
        mode = "subscription";
      }
    }

    if (line_items.length === 0) {
      return res.status(400).json({ error: "Invalid plan type or billing cycle combination" });
    }

    const hostUrl = req.headers.referer || `${req.protocol}://${req.get("host")}`;

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode,
      customer_email: userEmail,
      metadata: {
        userId,
        planType,
        billingCycle,
      },
      success_url: `${hostUrl.split("?")[0]}?checkout_success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${hostUrl.split("?")[0]}?checkout_cancel=true`,
    });

    res.json({ url: session.url, session_id: session.id });
  } catch (err: any) {
    console.error("Error creating checkout session:", err);
    res.status(500).json({ error: err.message });
  }
});

// Create Portal Session (Customer Self-Service Interface)
app.post("/api/stripe/create-portal", async (req, res) => {
  const { customerId } = req.body;

  if (!customerId) {
    return res.status(400).json({ error: "Missing customerId" });
  }

  const stripe = getStripe();
  if (!stripe) {
    return res.status(400).json({ error: "Stripe not configured on backend." });
  }

  try {
    const hostUrl = req.headers.referer || `${req.protocol}://${req.get("host")}`;
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${hostUrl.split("?")[0]}`,
    });

    res.json({ url: portalSession.url });
  } catch (err: any) {
    console.error("Error creating portal session:", err);
    res.status(500).json({ error: err.message });
  }
});

// Handle real subscription updates in Stripe webhook endpoint
app.post("/api/stripe/webhook", async (req, res) => {
  const stripe = getStripe();
  const signature = req.headers["stripe-signature"];

  if (!stripe || !signature) {
    return res.status(400).send("Webhook configurations error.");
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err: any) {
    console.error(`Webhook Signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  console.log(`Received Stripe Webhook Event: ${event.type}`);

  try {
    const supabaseAdmin = getSupabaseAdmin();

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata;

        if (metadata && metadata.userId) {
          const userId = metadata.userId;
          const planType = metadata.planType;
          const billingCycle = metadata.billingCycle;
          const stripeSubscriptionId = session.subscription as string || null;
          const stripeCustomerId = session.customer as string || null;
          const subscriptionStatus = billingCycle === "lifetime" ? "lifetime" : "active";
          
          let planExpiresAt: string | null = null;
          if (billingCycle === "monthly") {
            planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
          } else if (billingCycle === "yearly") {
            planExpiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
          }

          console.log(`Checkout succeeded for user ${userId}. Plan: ${planType}, Expires: ${planExpiresAt}`);

          if (supabaseAdmin) {
            await supabaseAdmin.from("profiles").update({
              active_plan: planType,
              billing_cycle: billingCycle,
              subscription_status: subscriptionStatus,
              plan_expires_at: planExpiresAt,
              stripe_customer_id: stripeCustomerId,
              stripe_subscription_id: stripeSubscriptionId,
            }).eq("id", userId);
          }
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as any;
        // Search user by stripe sub id or customer id
        if (supabaseAdmin) {
          const { data: profile } = await supabaseAdmin
            .from("profiles")
            .select("id, active_plan, billing_cycle")
            .eq("stripe_subscription_id", sub.id)
            .single();

          if (profile) {
            const planExpiresAt = new Date(sub.current_period_end * 1000).toISOString();
            let subscriptionStatus = "active";
            if (sub.status === "past_due") {
              subscriptionStatus = "past_due";
            } else if (sub.status === "unpaid" || sub.status === "canceled") {
              subscriptionStatus = "canceled";
            }

            await supabaseAdmin.from("profiles").update({
              subscription_status: subscriptionStatus,
              plan_expires_at: planExpiresAt,
            }).eq("id", profile.id);
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as any;
        if (supabaseAdmin) {
          const { data: profile } = await supabaseAdmin
            .from("profiles")
            .select("id")
            .eq("stripe_subscription_id", sub.id)
            .single();

          if (profile) {
            await supabaseAdmin.from("profiles").update({
              active_plan: "free",
              subscription_status: "canceled",
              plan_expires_at: null,
            }).eq("id", profile.id);

            // Cascade active_plan reset for family members inside this owner's space
            await supabaseAdmin.from("family_members").update({
              status: "removed",
            }).eq("family_owner_id", profile.id);
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as any;
        const subId = invoice.subscription as string;
        if (supabaseAdmin && subId) {
          const { data: profile } = await supabaseAdmin
            .from("profiles")
            .select("id")
            .eq("stripe_subscription_id", subId)
            .single();

          if (profile) {
            await supabaseAdmin.from("profiles").update({
              subscription_status: "past_due",
            }).eq("id", profile.id);
          }
        }
        break;
      }
    }
    res.json({ received: true });
  } catch (err: any) {
    console.error("Webhook processing error:", err);
    res.status(500).send(`Inner Webhook Error: ${err.message}`);
  }
});

// REST WEBHOOK SIMULATOR ENDPOINT (Extremely crucial for perfect Sandbox demoing in local mode!)
app.post("/api/stripe/simulate-webhook", async (req, res) => {
  const { eventType, userId, planType, billingCycle, userEmail } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "Missing userId for simulation" });
  }

  console.log(`[Simulating Sandbox Webhook] ${eventType} for active user id: ${userId}`);

  try {
    let responseMessage = "";
    
    if (eventType === "checkout.session.completed") {
      let planExpiresAt: string | null = null;
      if (billingCycle === "monthly") {
        planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      } else if (billingCycle === "yearly") {
        planExpiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
      }

      const subscriptionStatus = billingCycle === "lifetime" ? "lifetime" : "active";

      // 1. Update Supabase if enabled
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin) {
        await supabaseAdmin.from("profiles").update({
          active_plan: planType,
          billing_cycle: billingCycle,
          subscription_status: subscriptionStatus,
          plan_expires_at: planExpiresAt,
          stripe_customer_id: `cus_sim_${Math.random().toString(36).substring(7)}`,
          stripe_subscription_id: billingCycle !== "lifetime" ? `sub_sim_${Math.random().toString(36).substring(7)}` : null,
        }).eq("id", userId);
      }

      responseMessage = `Simulated checkout completion. User upgraded to ${planType} (${billingCycle}).`;
    } else if (eventType === "customer.subscription.deleted") {
      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin) {
        await supabaseAdmin.from("profiles").update({
          active_plan: "free",
          subscription_status: "canceled",
          plan_expires_at: null,
        }).eq("id", userId);
      }
      responseMessage = `Simulated cancellation. User downgraded to free.`;
    }

    res.json({ success: true, message: responseMessage });
  } catch (err: any) {
    console.error("Webhook simulation error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Dynamic Vite Dev Middleware & SPA fallbacks
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
