// Vercelサーバー関数: ブラウザからのリクエストを受けて、サーバー側でAPIキーを付けてAnthropicへ送る
// APIキーは Vercel の環境変数 ANTHROPIC_API_KEY（VITE_ なし）に入れる
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: "サーバーにAPIキーが設定されていません" } });
  }
  const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
  // 使えるモデルと長さを固定して、悪用されにくくする
  const safeBody = {
    model: "claude-haiku-4-5-20251001",
    max_tokens: Math.min(Number(body.max_tokens) || 3000, 4000),
    messages: body.messages,
    ...(body.system ? { system: body.system } : {}),
  };
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(safeBody),
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: { message: "API呼び出しに失敗しました" } });
  }
}
