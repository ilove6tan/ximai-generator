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
必須嚴格以 JSON 格式輸出，不要有任何其他文字或 markdown 符號。`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not configured' });

  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          response_mime_type: "application/json",
          temperature: 0.7,
        }
      }),
    });

    const data = await response.json();
    
    // 轉換 Gemini 格式為原本網頁可讀取的格式
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return res.status(200).json({ content: [{ text: textOutput }] });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
