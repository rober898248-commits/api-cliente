export default function HomePage() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
      <h1>Clientes API (Next.js + PostgreSQL)</h1>
      <p>Endpoints disponibles:</p>
      <ul>
        <li><code>GET /api/health</code></li>
        <li><code>POST /api/auth/login</code></li>
        <li><code>POST /api/auth/register</code></li>
        <li><code>GET /api/auth/me</code></li>
        <li><code>GET /api/clients?nombre=...</code></li>
        <li><code>POST /api/clients</code> (Admin)</li>
        <li><code>PUT /api/clients/:id</code> (Admin)</li>
        <li><code>DELETE /api/clients/:id</code> (Admin)</li>
      </ul>
    </main>
  );
}
