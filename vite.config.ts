import path from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

interface OrderEmailItem {
  name: string;
  variant: string;
  quantity: number;
  lineTotal: number;
}

interface OrderEmailRequestBody {
  to: string;
  customerName: string;
  orderTotal: number;
  items: OrderEmailItem[];
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

// This app has no real backend, so the order-confirmation email is sent
// from a dev-server middleware rather than a separate process — same
// origin as the app (no CORS to configure), and it just works under
// `npm run dev`. It intentionally only runs in the Vite dev server: a real
// deployment would need this reimplemented as an actual serverless/backend
// endpoint, since `vite preview` and static hosting don't run middleware.
function orderEmailApiPlugin(resendApiKey: string | undefined): Plugin {
  return {
    name: "order-email-api",
    configureServer(server) {
      server.middlewares.use("/api/send-order-email", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end("Method Not Allowed");
          return;
        }

        res.setHeader("Content-Type", "application/json");

        if (!resendApiKey) {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: "RESEND_API_KEY is not set. Copy .env.example to .env, add your key, and restart the dev server.",
            }),
          );
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const { to, customerName, orderTotal, items }: OrderEmailRequestBody = JSON.parse(
            Buffer.concat(chunks).toString("utf-8"),
          );

          const itemsHtml = items
            .map(
              (item) =>
                `<li>${escapeHtml(item.name)} (${escapeHtml(item.variant)}) &times; ${item.quantity} — $${item.lineTotal.toFixed(2)}</li>`,
            )
            .join("");

          const resendResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: "Nexus Gear <onboarding@resend.dev>",
              to: [to],
              subject: "Your Nexus Gear order is confirmed",
              html: `<h1>Thanks, ${escapeHtml(customerName)}!</h1><p>Your order totaling $${orderTotal.toFixed(2)} is confirmed:</p><ul>${itemsHtml}</ul>`,
            }),
          });

          if (!resendResponse.ok) {
            const errorBody = await resendResponse.text();
            res.statusCode = resendResponse.status;
            res.end(JSON.stringify({ error: errorBody }));
            return;
          }

          res.statusCode = 200;
          res.end(JSON.stringify({ success: true }));
        } catch (error) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Loaded without the 3rd-arg prefix restriction (default is "VITE_") so
  // RESEND_API_KEY is readable here — but it's only ever used inside the
  // server-side plugin below, never passed to `define`/`import.meta.env`,
  // so it never reaches the client bundle.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss(), orderEmailApiPlugin(env.RESEND_API_KEY)],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
  };
});
