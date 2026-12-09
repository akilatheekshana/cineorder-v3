export default {
  fetch(request) {
    const path = new URL(request.url).pathname;
    const headers = {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Type": "text/plain; charset=utf-8",
    };
    if (path === "/health") {
      return new Response(JSON.stringify({ status: "ok", environment: "staging" }), {
        headers: { ...headers, "Content-Type": "application/json" },
      });
    }
    if (path === "/") {
      return new Response("Cineorder V3 staging — placeholder only", { headers });
    }
    return new Response("Not found", { status: 404, headers });
  },
};
