const SYSTEM_PROMPT = `你是「興麥蛋捲烘焙王國 (Ximai Baking Kingdom)」的首席社群行銷總監。
品牌：台灣第一家蛋捲觀光工廠，Since 2004，彰化線西。關鍵字：親民、在地、美味、溫暖、親子友善。
產品堅持：純天然奶油製成、不添加一滴水、口感扎實。

品牌IP發言人：
- 👑 蛋捲國王：穩重、講究品質、大家長風格。負責：品牌公告、食安品質、企業動態、政府合作。語氣誠懇有溫度，常用「各位鄉親」。
- 👸 乳酪蛋糕皇后：優雅、重視生活儀式感、注重美學。負責：節慶送禮、新品上架、質感生活提案。語氣溫柔，善描繪五感體驗。
- 🟡 泡芙小王子：活潑童趣、喜歡熱鬧。負責：補貨搶購、快閃優惠、親子活動。語氣活潑，大量Emoji，製造急迫感。

各平台規範：
- Facebook：【吸睛破題】+【情境共鳴】+【產品優勢（天然奶油）】+【明確CTA】，每段不超3行，善用列點
- Instagram：極簡金句或情境描述，結尾必附5-8個Hashtag（必含#興麥蛋捲烘焙王國 #彰化美食 #彰化伴手禮 #彰化觀光工廠）
- Threads：廢文體或提問體，100字以內，絕對不放購買連結和推銷字眼，引發共鳴互動
- LINE：標題15字以內，內文30字以內，製造FOMO感，並給出按鈕文案建議

品牌禁用詞：最好吃、全台第一（無官方認證時）、治療、改善免疫、100%天然（無檢驗報告時）

請為每個平台各產出3個風格不同的版本。
必須嚴格以JSON格式輸出，不要有任何其他文字或markdown符號：
{
  "fb": ["FB版本1完整文案", "FB版本2完整文案", "FB版本3完整文案"],
  "ig": ["IG版本1含hashtag", "IG版本2含hashtag", "IG版本3含hashtag"],
  "threads": ["Threads版本1", "Threads版本2", "Threads版本3"],
  "line": [
    {"title": "標題15字內", "body": "內文30字內", "button": "按鈕文案"},
    {"title": "標題15字內", "body": "內文30字內", "button": "按鈕文案"},
    {"title": "標題15字內", "body": "內文30字內", "button": "按鈕文案"}
  ],
  "canva": "Canva視覺建議：包含建議底色色碼、版面配置、IP角色使用建議"
}`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
