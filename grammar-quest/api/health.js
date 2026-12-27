export default function handler(req, res) {
  res.status(200).json({
    ok: true,
    service: 'grammar-quest-api',
    timestamp: new Date().toISOString(),
    configured: {
      supabase: Boolean((process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL) && process.env.SUPABASE_SERVICE_ROLE_KEY),
      resend: Boolean(process.env.RESEND_API_KEY),
      adminEmailConfigured: Boolean(process.env.ADMIN_EMAIL || 'rekhaganesh2008@gmail.com'),
    },
  });
}
