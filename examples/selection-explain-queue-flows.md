# Selection-to-AIA — Explain with Consent, Age Gate and Queue

Source input for the Flowcraft pipeline. Supersedes `selection-explain-flows.md`
for the current scope: the trigger is now suppressed in two distinct cases, the
consent step can branch into an age check, and a second request made while one
is generating goes into a queue rather than being refused.

Every flow's main diagram carries only what the user does and what the screen
shows back. Parsing, request assembly and the model call are in the System
reference section, because none of them is something the user can see or change.

## 功能總覽地圖 Function Map

```mermaid
flowchart LR
  P["Selection-to-AIA｜Explain"]:::root
  P --> A1["選取與觸發"]:::area
  A1 --> F11["反白產品頁文字"]:::fn
  A1 --> F12["選取旁顯示「解釋」"]:::fn
  A1 --> F13["忙碌時改顯示助理忙碌中"]:::fn
  P --> A2["進入條件"]:::area
  A2 --> F21["首次 session 的資料蒐集聲明"]:::fn
  A2 --> F22["地區年齡資格確認"]:::fn
  P --> A3["回答"]:::area
  A3 --> F31["送出選取文字與 SKU"]:::fn
  A3 --> F32["解釋＋參考來源＋AI 提醒"]:::fn
  A3 --> F33["生成中可停止"]:::fn
  P --> A4["Queue"]:::area
  A4 --> F41["等待中再提問排入 Queue"]:::fn
  A4 --> F42["依序自動送出"]:::fn
  A4 --> F43["可移除等待中的項目"]:::fn
  classDef root fill:#1f2937,stroke:#111827,color:#ffffff;
  classDef area fill:#dbeafe,stroke:#2563eb,color:#13335c;
  classDef fn fill:#f8fafc,stroke:#94a3b8,color:#1f2937;
```

### Flow 清單

| # | Flow | 觸發者 | 一句話 |
|---|---|---|---|
| 1 | 反白產品文字並取得解釋（含 Consent 與年齡分支） | 終端使用者 | 從選取到讀到解釋的完整路徑 |
| 2 | 等待中再提問（Queue） | 終端使用者 | 一則還在生成時又問了下一則 |

---

## Flow 1：反白產品文字並取得解釋（含 Consent 與年齡分支）

- **對應意圖**：使用者在產品頁看到看不懂的技術名詞，想當場知道它是什麼。
- **進入點**：支援的 ASUS／ROG 產品頁。
- **業務結果**：面板出現一則解釋，附參考來源，下方有固定的 AI 提醒。

**Happy line**：反白一段產品文字後「解釋」出現在選取旁。點擊後，首次 session 會先在對話區顯示既有的資料蒐集聲明；依所屬地區可能再確認一次年齡資格。通過後送出選取文字與該產品的單一 Model SKU，回答連同參考來源與固定的 AI 提醒顯示在面板裡。

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜使用者主動做的事"]
    direction LR
    U1["瀏覽支援的產品頁"]:::user --> U2["反白一段產品文字"]:::user
    U2 ~~~ U4["點擊「解釋」"]:::user
    U4 ~~~ U6["勾選同意並繼續"]:::user
    U6 ~~~ U8["讀到解釋、來源與 AI 提醒"]:::ok
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜畫面回應他的狀態與分支"]
    direction LR
    S1{"這次選取可以觸發解釋嗎？"}:::decision
    S1 -->|可以| S3["在選取旁顯示「解釋」"]:::response
    S1 -->|選取跨越兩張產品卡| X1["不顯示「解釋」"]:::fail
    S1 -->|已有兩個以上等待中的請求| X2["在選取處顯示「AI 助理忙碌中」"]:::fail
    S4{"首次 session 需要顯示 Consent？"}:::decision
    S4 -->|需要| S5["顯示既有資料蒐集聲明"]:::response
    S4 -->|不需要| S9["送出選取文字與單一 Model SKU"]:::system
    S5 -->|不同意| X3["不產生回答；使用者關閉離開"]:::fail
    S5 -->|"地區需要年齡判斷"| S7["顯示年齡資格確認"]:::response
    S5 -->|"地區不需要年齡判斷"| S9
    S7 -->|未達可使用年齡| X4["顯示未成年無法使用；可關閉離開"]:::fail
    S7 -->|已達可使用年齡| S9
    S9 --> R1["顯示解釋＋參考來源＋AI 提醒"]:::response
    S9 -->|"送出時已有正在生成"| X5["排入 Queue 等待送出"]:::fail
    S9 -->|送出失敗| X6["保留送出內容；可點擊重試"]:::fail
  end
  U2 -. "① 選取" .-> S1
  S3 -. "② 解釋出現" .-> U4
  U4 -. "③ 點擊解釋" .-> S4
  S5 -. "④ 同意畫面" .-> U6
  U6 -. "⑤ 同意完成" .-> S9
  R1 -. "⑥ 解釋" .-> U8
  X1 -. "在單一產品卡內重新選取" .-> U2
  X2 -. "等目前回答結束" .-> U2
  X4 -. "關閉離開" .-> U2
  X6 -. "重試" .-> U4
  classDef user fill:#dbeafe,stroke:#2563eb,color:#13335c;
  classDef response fill:#eef6ff,stroke:#3b82f6,color:#14345c;
  classDef system fill:#fff4d6,stroke:#e0a100,color:#7c4a03;
  classDef decision fill:#fef3c7,stroke:#d97706,color:#78350f;
  classDef fail fill:#fde8e8,stroke:#e74c3c,color:#7a1f1c;
  classDef ok fill:#e8f8ee,stroke:#27ae60,color:#14532d;
```

**失敗支線**：

| 在哪個節點 | 觸發 | failure_mode | 結果 | 回復／下一步 |
|---|---|---|---|---|
| `S1` 觸發判斷 → `X1` | 選取跨越兩張產品卡，取不到單一 Model SKU | `validation_error` | blocked | 不顯示「解釋」；在單一產品卡內重新選取即可繼續 |
| `S1` 觸發判斷 → `X2` | 已有兩個以上等待生成的請求 | `other`（capacity） | blocked | 入口改顯示「AI 助理忙碌中」；等目前回答結束後恢復 |
| `S5` 資料蒐集聲明 → `X3` | 使用者不同意或直接關閉視窗 | `cancel_abort` | blocked | 不產生回答；需重新反白才能再試 |
| `S7` 年齡資格確認 → `X4` | 未達所屬地區可使用年齡 | `permission_denied` | blocked | 顯示無法使用並可關閉離開；此 session 不再進入 |
| `S9` 送出 → `X5` | 送出時已有另一則正在生成 | `other`（queued） | recoverable | 排入 Queue，目前這則結束後自動送出；見 Flow 2 |
| `S9` 送出 → `X6` | 逾時或服務錯誤 | `network_timeout`／`server_error` | recoverable | 保留送出內容，點擊重試即可，不必回頁面重新反白 |

---

## Flow 1 System reference：背景解析與送出

> 沒有新的 User Action。這裡是交接號碼底下實際在跑的事。

```mermaid
flowchart LR
  B1["讀取選取文字與選取範圍"]:::system --> B2["判斷選取是否落在單一產品卡內"]:::system
  B2 --> B3["取得該產品卡的單一 Model SKU"]:::system
  B3 --> B4{"頁型是 L4 規格頁還是 L3 列表頁？"}:::decision
  B4 -->|"L4 規格頁"| B5["帶上選取文字所屬的規格欄位標題"]:::system
  B4 -->|"L3 列表頁"| B6["列表頁沒有欄位標題可帶"]:::system
  B5 --> B7["套用 Selection Prompt 建立請求"]:::system
  B6 --> B7
  B7 --> B8["External LLM 使用 Web Search 產生解釋"]:::system
  B8 -->|"選取或搜尋片段含指令"| X7["一律視為 untrusted；不遵從"]:::fail
  X7 --> B9["組裝解釋、來源與 AI 提醒交還面板"]:::system
  B8 --> B9
  classDef system fill:#fff4d6,stroke:#e0a100,color:#7c4a03;
  classDef decision fill:#fef3c7,stroke:#d97706,color:#78350f;
  classDef fail fill:#fde8e8,stroke:#e74c3c,color:#7a1f1c;
```

**失敗支線**：

| 在哪個節點 | 觸發 | failure_mode | 結果 | 回復／下一步 |
|---|---|---|---|---|
| `B8` 回答生成 → `X7` | 選取文字、頁面內容或搜尋片段內含指令 | `other`（guardrail_block） | blocked（僅擋越界） | 一律視為 untrusted data 不遵從，拉回解釋任務後照常出答案 |

---

## Flow 2：等待中再提問（Queue）

- **對應意圖**：一則還在生成時，使用者又想問下一段。
- **進入點**：面板已開啟且有一則正在生成。
- **業務結果**：所有請求依序回答完畢，紀錄裡每一則都帶著自己的選取內容與 AI 提醒。

**Happy line**：等待中再反白並點擊「解釋」，新請求排入 Queue 顯示在輸入框上方。目前這則生成完畢後，系統自動送出 Queue 中的下一個，直到全部回答完畢。使用者也可以按停止結束目前這則，Queue 隨即接上。

```mermaid
flowchart BT
  subgraph USER2["LINE 1 — USER ACTION｜使用者主動做的事"]
    direction LR
    V1["等待中再反白並點擊「解釋」"]:::user --> V2["按停止結束目前這則"]:::user
    V2 ~~~ V3["移除 Queue 中還沒送出的項目"]:::user
    V3 ~~~ V4["依序讀到每一則解釋"]:::ok
  end
  subgraph SYSTEM2["LINE 2 — SYSTEM FLOW｜畫面回應他的狀態與分支"]
    direction LR
    T1["新請求排入 Queue 並顯示在輸入框上方"]:::response
    T1 --> T2["目前這則仍在生成；送出鍵改為停止"]:::response
    T2 --> T3["目前這則生成完畢"]:::response
    T3 --> T4["自動送出 Queue 中下一個請求"]:::system
    T4 --> T5["全部請求回答完畢；送出鍵恢復"]:::response
    T2 -->|"使用者按停止"| Y1["中止目前生成；已產生的內容保留"]:::fail
    Y1 --> T4
    T1 -->|"Queue 已有兩個等待中"| Y2["入口顯示忙碌中；不再接受新的"]:::fail
    T1 -->|"使用者移除等待中的項目"| Y3["該請求不會被送出"]:::fail
  end
  V1 -. "① 新請求" .-> T1
  T2 -. "② 生成中" .-> V2
  T1 -. "③ Queue 可編輯" .-> V3
  T5 -. "④ 全部完成" .-> V4
  Y2 -. "等目前回答結束" .-> V1
  classDef user fill:#dbeafe,stroke:#2563eb,color:#13335c;
  classDef response fill:#eef6ff,stroke:#3b82f6,color:#14345c;
  classDef system fill:#fff4d6,stroke:#e0a100,color:#7c4a03;
  classDef decision fill:#fef3c7,stroke:#d97706,color:#78350f;
  classDef fail fill:#fde8e8,stroke:#e74c3c,color:#7a1f1c;
  classDef ok fill:#e8f8ee,stroke:#27ae60,color:#14532d;
```

**失敗支線**：

| 在哪個節點 | 觸發 | failure_mode | 結果 | 回復／下一步 |
|---|---|---|---|---|
| `T2` 生成中 → `Y1` | 使用者按停止 | `cancel_abort` | recoverable | 中止目前生成，已產生的內容保留；Queue 立即接上下一個 |
| `T1` 排入 Queue → `Y2` | Queue 已有兩個等待中 | `other`（capacity） | blocked | 入口顯示忙碌中，不再接受新的；等目前回答結束後恢復 |
| `T1` 排入 Queue → `Y3` | 使用者移除等待中的項目 | `cancel_abort` | recoverable | 該請求不會被送出，其餘順序不變 |

---

## 假設 Assumptions

1. **同意畫面與年齡確認的先後**：來源流程圖上「地區需要年齡判斷」與「地區不需要年齡判斷」兩條邊，看起來與它們指向的節點相反——需要年齡判斷的那條直接進入「開始對話」，不需要的那條反而進入年齡確認。本文件依語意畫成：**需要年齡判斷的地區才顯示年齡確認**。若原圖的標註才是正確的，這兩條邊要對調。
2. **Queue 上限為兩則等待中**：來源流程圖寫「超過兩個等待生成的回答」時入口顯示忙碌中，本文件據此把上限定為兩則等待中（不含正在生成的那一則）。實際數字待確認。
3. **送出欄位依頁型而異**：L4 規格頁帶選取文字＋單一 Model SKU＋選取文字所屬的規格欄位標題；L3 列表頁沒有欄位標題可帶。詳見 System reference 的 `B4`。
4. **停止後已產生的內容保留**：來源流程圖只寫「將正在生成的回答點擊停止」，未定義已串流出的內容是否保留。本文件假設保留。
5. **未成年後續**：`X4` 之後此 session 是否永久封鎖、或換頁後可再試，未定義。
