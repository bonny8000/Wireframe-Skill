# Selection-to-AIA One-click Explain — User Flows

Source input for the Flowcraft pipeline. Reflects the 2026-08-06 product
correction: the selection trigger is a single Explain action shown directly on
the selection, the answer comes from an External LLM with Web Search, and every
answer carries the fixed AI disclaimer. The dot trigger, the Explain／Ask pair,
suggestions, free-form questions, Intent Router and the Evidence Gate are
superseded and must not appear in any generated artifact.

## 功能總覽地圖 Function Map

```mermaid
flowchart LR
  P["Selection-to-AIA One-click Explain"]:::root --> F1["Selection 選取"]:::area
  P --> F2["Context 解析"]:::area
  P --> F3["Request 組裝"]:::area
  P --> F4["Answer 產生"]:::area
  F1 --> A1["偵測有效反白"]:::fn
  F1 --> A2["選取旁顯示 Explain"]:::fn
  F1 --> A3["選取失效即移除"]:::fn
  F2 --> A4["取得 selectedText"]:::fn
  F2 --> A5["同容器取得 productName"]:::fn
  F2 --> A6["同容器取得 exact skuId"]:::fn
  F3 --> A7["套用 controlled prompt"]:::fn
  F3 --> A8["建立獨立 Selection Request"]:::fn
  F4 --> A9["External LLM＋Web Search"]:::fn
  F4 --> A10["直接展示＋固定免責文字"]:::fn
```

## Flow 1：選取產品頁文字並一鍵取得解釋

使用者反白一段產品文字後，Explain 直接出現在選取旁。點擊才送出請求，請求一定
帶著 selectedText、productName、exact skuId 與固定用途的 controlled prompt。
回答由 External LLM 使用 Web Search 產生，直接顯示，下方固定附上 AI 免責文字。

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜只放使用者主動操作"]
    direction LR
    U1["瀏覽產品頁"]:::user --> U2["反白產品文字"]:::user
    U2 ~~~ U3["點擊 Explain"]:::user
    U3 ~~~ U4["讀到解釋與 AI 免責文字"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜Automatic／Background／UI"]
    direction LR
    S1["讀取 selectedText 與 Range 座標"]:::system --> S2["解析同容器 productName 與 exact skuId"]:::system
    S2 --> S3{"context 是否完整且唯一？"}:::decision
    S3 -->|Yes| S4["在選取旁顯示 Explain action"]:::response
    S3 -->|No| X1["不猜測產品身分／不顯示 Explain"]:::fail
    S5["套用 controlled prompt 建立獨立 Selection Request"]:::system --> S6{"送出前 selection 仍有效？"}:::decision
    S6 -->|No| X2["不以舊 context 呼叫 LLM"]:::fail
    S6 -->|Yes| S7["External LLM 使用 Web Search 產生解釋"]:::system
    S7 --> D2{"回答 outcome？"}:::decision
    D2 -->|Answered| R1["顯示 LLM 解釋＋固定 AI 免責文字"]:::response
    D2 -->|No reliable source| R2["顯示一般性解釋＋固定 AI 免責文字"]:::response
    D2 -->|Timeout／service error| X3["暫時無法解釋；保留本次 selection"]:::fail
  end
  U2 -. "① Selection" .-> S1
  S4 -. "② Explain ready" .-> U3
  U3 -. "③ Explain" .-> S5
  R1 -. "④ Answer" .-> U4
  R2 -. "④ General answer" .-> U4
  X1 -. "Reselect" .-> U2
  X2 -. "Reselect" .-> U2
  X3 -. "Retry" .-> U3
```

## Flow 2：讀完後接著解釋下一段文字

使用者一路往下看規格，連續針對好幾段文字各要一次解釋。每一次送出的都是全新的獨立
請求，請求本身不帶入先前的對話；但畫面上的對話紀錄會留著，新的解釋接在既有內容
下方。每一則都帶著當時的選取文字與確切 SKU，所以讀者永遠看得出哪一段解釋在講哪
一行規格、哪一台機器。要處理的是順序：前一次還沒回來就被改選時放棄它，較慢的舊
回應後到時不接進紀錄，切換 SKU 後先前的解釋仍在紀錄裡，必須看得出它屬於先前的機器。

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜只放使用者主動操作"]
    direction LR
    U1["讀完第一段解釋"]:::user --> U2["反白另一段文字"]:::user
    U2 ~~~ U3["點擊 Explain"]:::user
    U3 ~~~ U4["讀到取代後的新解釋"]:::user
    U4 ~~~ U5["切換 SKU 規格"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜Automatic／Background／UI"]
    direction LR
    S1["解析新的選取文字與同一容器 SKU"]:::system --> S2["在新選取旁顯示 Explain"]:::response
    S3{"前一次請求是否仍在進行？"}:::decision
    S3 -->|No| S4["建立全新獨立 Selection Request"]:::system
    S3 -->|Yes| X1["放棄前一次產生"]:::fail
    X1 --> S4
    S4 --> S5["External LLM 使用 Web Search 產生新解釋"]:::system
    S5 --> D2{"回應是否來自最新請求？"}:::decision
    D2 -->|Yes| R1["接在既有對話下方＋固定 AI 免責文字"]:::response
    D2 -->|No| X2["丟棄過期回應；不接進對話紀錄"]:::fail
    X3["移除 Explain；對話紀錄保留"]:::fail
    X4["先前解釋留在紀錄；標示屬於先前 SKU"]:::fail
  end
  U2 -. "① New selection" .-> S1
  S2 -. "② Explain ready" .-> U3
  U3 -. "③ Explain" .-> S3
  R1 -. "④ New answer" .-> U4
  U2 -. "Click elsewhere" .-> X3
  X3 -. "Reselect" .-> U2
  U5 -. "⑤ SKU changed" .-> X4
  X4 -. "Reselect under new SKU" .-> U2
```
