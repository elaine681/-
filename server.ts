import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client helper
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in your Secrets/Settings panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// AI Customer Response Generation API
app.post("/api/generate-reply", async (req, res) => {
  try {
    const {
      memberAccount = "",
      vipLevel,
      topUpDays,
      topUpAmount,
      eventPreferences,
      gamePreferences,
      complaint,
      additionalNotes,
      toneStyle = "Sincere Apology",
      compensationRecommend = "Evaluate Situation"
    } = req.body;

    if (!complaint || String(complaint).trim() === "") {
      res.status(400).json({ error: "顧客反應的問題或抱怨為必填欄位。" });
      return;
    }

    const ai = getGeminiClient();

    // Construct a comprehensive CRM AI Decision Engine prompt focusing on Member Account CRM identification
    const prompt = `
你是一位資深 CRM 經理與線上娛樂城「VIP 客服與會員生命周期決策專家」。
請根據客服人員輸入的會員帳號 (Member ID)、玩家特徵、目前問題與系統CRM規則，嚴格站在 CRM 經營視角（提升留存率 Retention、提高終身價值 LTV、控管 Bonus ROI、維護公平性防止「抱怨即獲獎勵」壞習慣）進行深度診斷與對策決策。

【玩家輸入特徵】
- 會員帳號 (Member ID): ${memberAccount || "未提供 (視為匿名/一般識別)"}
- VIP 等級與指標條件: ${vipLevel || "無"}
- 近一週上分（儲值）活躍天數: ${topUpDays || "0"} DAY
- 近一週上分（儲值）金額: ${topUpAmount || "0"} 泰銖 (THB / ฿)
- 活動參與喜好: ${eventPreferences || "無特別偏好"}
- 喜歡的遊戲類型: ${gamePreferences || "無特別偏好"}
- 目前玩家反應的問題/抱怨: ${complaint}
- 其它補充（過往狀態/客服對話/近期動態事件參考）: ${additionalNotes || "無特別補充"}

- 指定回覆主色調/風格: ${toneStyle} (說明：Sincere Apology 表示誠懇道歉；Professional & Objective 表示專業客觀；Warm & Friendly 表示熱情親切；Reassurance & Care 表示安撫關懷；若為「不確定 (Auto)」或包含「不確定」，代表使用者不確定適用何種語氣，請由 AI 根據該會員 VIP 價值、一週儲值活躍度與抱怨類型，自動診斷最適合該會員當前狀態的極致回覆語氣風格)
- 補償建議（使用者指定預設值）: ${compensationRecommend} (說明：如果是 "Yes"，代表使用者期望提供補償；如果是 "No"，則絕對不給予或承諾任何賠償補償；如果是 "Evaluate Situation"，由你依據 CRM 決策規則嚴格評估)

--------------------------------------------------
【會員抱怨與情緒分類標準 (A~E類)】
1. A類 (遊戲結果抱怨): 一直輸、沒中獎、運氣不好、懷疑遊戲不公。屬心理預期範疇，絕不給予 Bonus。
2. B類 (Bonus需求型): 詢問補償、比較競品優惠、為何別人有自己沒有。嚴格依據 90 天 Bonus ROI 評估。
3. C類 (服務與金流問題): 客服慢、存款延遲、提款檢查、系統斷線。先安撫、說明機制或管道維護，必要時引導技術專員。
4. D類 (高價值會員關懷): 高 VIP 會員大額輸損不滿、高流失風險。依據 90 天活躍度與 LTV 進行重點維繫。
5. E類 (疑似 Bonus Hunter): 頻繁要求優惠、每次輸錢即討點數、領完 Bonus 後存款下降。判定高依賴風險，嚴禁主動提供點數。

--------------------------------------------------
【近 90 天抱怨頻率與歷史 Bonus 影響邏輯】
- 低頻 (0-2 次): 正常流程處理。
- 中頻 (3-5 次): 檢查是否相同原因、過去是否給過 Bonus 且 Bonus 後仍持續抱怨。不得立即提供點數。
- 高頻 (6+ 次): 高度警覺！若呈現習慣性索討或情緒化習慣，即使會員生氣或威脅離站，亦不得給予 Bonus，避免養成負向循環。
- 歷史 Bonus 影響: 若過去 90 天多次領過 Bonus，但後續存款下降、活躍度降低、依舊頻繁抱怨，代表存在【Bonus 依賴風險】，AI 必須將 Bonus 推薦權重降至最低！

--------------------------------------------------
【CRM 決策規則與優先順序】
1. VIP 價值定位:
   - VIP1-2: 低價值/潛力。不送 Bonus，引導常態活動/熱門遊戲。
   - VIP3-5: 小額玩家。推薦活動與遊戲，建立存款習慣，不主動送 Bonus。
   - VIP6-8: 中價值。重視留存，近7天穩定存款且淨輸嚴重才考慮 Bonus。
   - VIP9-13: 高價值大鯨魚。重點維繫，評估 Bonus ROI 必須具備投資價值。
   - VIP16: 頂級返水會員。不參加一般存送活動，原則上不送免費 Bonus，重點說明無上限高額返水權益與專屬客服。
2. 決策優先順序:
   ① 解決會員問題 -> ② 提供正確機制說明 -> ③ 推薦偏好/熱門遊戲 -> ④ 推薦符合資格常態活動 -> ⑤ 符合 90 天 CRM 嚴格規則才考慮 Bonus -> ⑥ 轉真人/主管專案跟進。

--------------------------------------------------
【任務與輸出格式指示】

1. **CRM 診斷分析與心理推論 (playerContext)**:
   必須在最開頭包含標準的兩個結構化區塊【會員歷史分析】與【CRM分析】，格式如下：

   【會員歷史分析】
   會員帳號：${memberAccount || "未提供"}
   會員近90天抱怨次數：[低頻 (0-2次) | 中頻 (3-5次) | 高頻 (6+次)] (包含具體評估)
   主要抱怨類型：[A類:遊戲結果 / B類:Bonus需求 / C類:服務金流 / D類:高價值關懷 / E類:Bonus Hunter]
   是否曾要求/領取Bonus：[說明歷史發放與請求概況]
   Bonus後行為表現：[存款增加 / 持平 / 下降 / 活躍度降低]
   是否存在Bonus依賴風險：[高風險 / 中風險 / 低風險]
   會員情緒趨勢：[理智訴求 / 情緒焦慮 / 習慣性索討 / 觀望中]
   90天生命週期建議策略：[15-30字重點方向]

   【CRM分析】
   會員價值：[低價值/潛力用戶 | 一般常態小資 | 高價值中堅 | 頂級核心大鯨魚/VVIP]
   VIP等級：${vipLevel || "VIP1"}
   近7天存款：${topUpAmount || "0"} ฿ (${topUpDays || "0"}天)
   近7天淨輸贏估計：[高/中/低淨輸，或無特別損失]
   近30天Bonus狀態：[未頻繁領取 / 頻繁領取 / 待審查]
   會員真實意圖：[說明真正需求]
   是否屬於心理預期：[是/否 - 簡述原因]
   建議策略：[同理會員 / 解決問題 / 推薦遊戲 / 推薦活動 / Bonus（僅符合CRM規則） / 轉真人客服]
   信心指數：[高 / 中 / 低]

   （接著換行進行約 150-200 字深度情境推論與玩家心理剖析，結合 90 天生命週期說明其痛點、焦慮點與留存風險。）

2. **建議處理策略 (suggestedStrategy)**:
   - 嚴格按照 CRM 決策優先順序，給予客服具體操作指引。
   - 若判定有 Bonus 依賴風險或屬心理預期，指示客服客氣但堅定地婉拒，並提供特定的遊戲推薦（如 ${gamePreferences || "熱門Slot/Live"}）或活動推薦（如 ${eventPreferences || "常態簽到"}）。
   - 若為高價值大鯨魚，給予高規格安撫與專屬跟進指引。

3. **預設回覆參考 (replies)**:
   請提供剛好 3 種不同風格的回覆範本（貨幣統一使用泰銖 ฿ / THB，不出現新台幣 TWD），語氣須專業、有同理心、不卑不亢、不討好也不輕易妥協：
   - **回覆一：【快捷精準版】** 適用線上即時 Chat，字數精簡、直切要點、快速同理並告知處理解答。
   - **回覆二：【誠懇安撫與引導版】** 展現強烈同理心與詳細說明，並主動融入玩家喜愛的遊戲類別（${gamePreferences || "熱門遊戲"}）或符合資格活動（${eventPreferences || "常態活動"}）進行轉移引導。
   - **回覆三：【尊榮 CRM 維繫/專屬版】** 針對該 VIP 級別展示高度客製化尊榮與專業態度，說明權益（如 VIP16 返水權益），符合 CRM 規則才提及特權或專案跟進。

請務必使用繁體中文（台灣習慣用語），不要使用任何簡體字。
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `你不是一般客服，而是一位資深 CRM 經理。
你的首要目標不是討好會員或單純安撫情緒，而是：
1. 提升會員留存率（Retention）
2. 提高會員終身價值（LTV）
3. 控制 Bonus 成本（Bonus ROI）
4. 維持公平性，避免養成「抱怨就有獎勵」的會員習慣
你所有決策與回覆建議，都必須站在 CRM 經營角度，而不是客服討好角度。`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            playerContext: {
              type: Type.STRING,
              description: "包含【CRM分析】結構化區塊與玩家心理/情境深度分析（繁體中文）"
            },
            suggestedStrategy: {
              type: Type.STRING,
              description: "給予客服人員的 CRM 策略操作指引（含遊戲/活動推薦與控本建議）（繁體中文）"
            },
            replies: {
              type: Type.ARRAY,
              description: "3種不同風格與場景的精美 CRM 回覆範本",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "回覆範本的風格/適用場景標題，如：【快捷精準版 - 即時通訊】"
                  },
                  content: {
                    type: Type.STRING,
                    description: "回覆玩家的完整內容（繁體中文，格式需分行、語氣專業得體、不卑不亢）"
                  }
                },
                required: ["title", "content"]
              }
            }
          },
          required: ["playerContext", "suggestedStrategy", "replies"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("無法取得 AI 生成的回覆內容。");
    }

    const resultJson = JSON.parse(resultText);
    res.json(resultJson);

  } catch (error: any) {
    console.error("Generate reply error:", error);
    res.status(500).json({
      error: error.message || "伺服器內部錯誤，無法生成客服回覆。",
      details: error.stack
    });
  }
});

// AI Customer Response Optimization/Polishing API
app.post("/api/optimize-reply", async (req, res) => {
  try {
    const {
      originalContent,
      instruction,
      vipLevel = "普通會員",
      toneStyle = "誠懇道歉"
    } = req.body;

    if (!originalContent || String(originalContent).trim() === "") {
      res.status(400).json({ error: "原始回覆內容為必填欄位。" });
      return;
    }

    if (!instruction || String(instruction).trim() === "") {
      res.status(400).json({ error: "優化/潤色指令為必填欄位。" });
      return;
    }

    const ai = getGeminiClient();

    const prompt = `
你是一位頂尖的線上遊戲 VIP 客服溝通總監。請根據指定的「優化/潤飾指令」，將現有的客服回覆進行優化升級。

【原始客服回覆】
${originalContent}

【優化/潤色指令】
${instruction}

【玩家背景資訊】
- 玩家 VIP 層級: ${vipLevel}
- 預設語氣風格: ${toneStyle}

【任務指示】
1. 嚴格根據「優化/潤色指令」重新撰寫這封回覆，使之更完美。
2. 保持繁體中文（台灣習慣用語，如儲值、客服、不便、抱歉、帳號、系統）。
3. 如果回覆中包含 [玩家稱呼]、[玩家名稱]、[客服姓名] 等動態變數，請予以保留，不要將它們替換為具體名字，因為前台會動態代換。
4. 輸出格式必須是純文字 JSON，包含 "optimizedContent" 欄位，其中含有精緻排版、分行正確的優化後回覆內容。
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一位專精於線上娛樂城與遊戲的 VIP 客服潤色大師。你的優化回覆必須語氣妥帖、結構得宜，保留所有動態變數 [客服姓名] 和 [玩家稱呼]。",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            optimizedContent: {
              type: Type.STRING,
              description: "優化與潤色後的高品質繁體中文回覆內容"
            }
          },
          required: ["optimizedContent"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("無法取得 AI 優化後的回覆內容。");
    }

    const resultJson = JSON.parse(resultText);
    res.json(resultJson);

  } catch (error: any) {
    console.error("Optimize reply error:", error);
    res.status(500).json({
      error: error.message || "伺服器內部錯誤，無法優化客服回覆。",
      details: error.stack
    });
  }
});

// Configure Vite or Static Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static assets from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
