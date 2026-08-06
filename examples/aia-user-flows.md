# Selection-to-AIA User Flows

Source input for the Flowcraft example pipeline. Regenerate every artifact in this
folder with `npm run build:examples`.

## 功能總覽地圖 Function Map

```mermaid
flowchart LR
  P["Selection-to-AIA"]:::root --> F1["選取規格"]:::area
  P --> F2["Explain this"]:::area
  P --> F3["Ask about this"]:::area
  P --> F4["Grounded Answer"]:::area
  F1 --> A1["解析 exact SKU"]:::fn
  F1 --> A2["驗證 1–5 units／same SKU"]:::fn
  F2 --> A3["建立預設 question contract"]:::fn
  F3 --> A4["Suggestion／free-form question"]:::fn
  F3 --> A5["送出後 Intent Router"]:::fn
  F4 --> A6["Source binding"]:::fn
  F4 --> A7["S1–S3 Claims"]:::fn
  F4 --> A8["Fail-closed validation"]:::fn
```

## Flow 1：選取規格並取得 Selection Trigger

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜只放使用者主動操作"]
    direction LR
    U1["開啟產品頁"]:::user --> U2["反白 1–5 項規格"]:::user
    U2 ~~~ U3["點擊 Explain／Ask"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜Automatic／Background／UI"]
    direction LR
    S1["讀取 Selection Range"]:::system --> S2["解析 exact SKU 與 content units"]:::system
    S2 --> S3{"符合 Selection 規則？"}:::decision
    S3 -->|Yes| S4["建立 Context 並顯示 Trigger"]:::response
    S3 -->|No| X1["不建立 Context／不顯示 Trigger"]:::fail
  end
  U2 -. "① Selection" .-> S1
  S4 -. "② Trigger ready" .-> U3
  X1 -. "Reselect" .-> U2
```

## Flow 2：使用 Explain this 取得說明

Selection Context is sticky. Once a selection is captured it stays in the
composer even after the user clears the highlight on the page, so there is no
"context expired" state to report. It is replaced by choosing other text, or
dropped by dismissing the chip — a control revealed on hover.

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜只放使用者主動操作"]
    direction LR
    U1["點擊 Explain this"]:::user ~~~ U2["閱讀 AI 給出的回答"]:::user
    U2 ~~~ U3["改選其他內容或清除 Context"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜Automatic／Background／UI"]
    direction LR
    S1["沿用既有 Selection Context＋建立 Explain contract"]:::system --> S2["開啟 AIA＋執行 Grounded Answer"]:::system
    S2 --> D2{"回答 outcome？"}:::decision
    D2 -->|Validated| R1["顯示可信說明"]:::response
    D2 -->|Limited evidence| R2["顯示可確認內容＋查證步驟"]:::response
    D2 -->|Service failure| X2["暫時無法回答；保留 Context"]:::fail
    R3["以新選取取代或清空 Context；保留對話"]:::response
  end
  U1 -. "① Explain" .-> S1
  R1 -. "② Answer" .-> U2
  R2 -. "② Limited answer" .-> U2
  X2 -. "③ Retry" .-> U3
  U3 -. "④ Replace／Clear" .-> R3
```

## Flow 3：使用 Ask about this 提出問題

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜只放使用者主動操作"]
    direction LR
    U1["點擊 Ask about this"]:::user ~~~ U2["選擇 suggestion／輸入問題"]:::user
    U2 --> U3["送出問題"]:::user
    U3 ~~~ U4["閱讀回答"]:::user
    U4 ~~~ U5["補充澄清資訊"]:::user
    U5 ~~~ U6["繼續比較／推薦／其他旅程"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜Automatic／Background／UI"]
    direction LR
    S1["開啟 AIA＋顯示 Context／suggestions／input"]:::response --> S2["接收＋驗證 user question"]:::system
    S2 --> D1{"Intent Router？"}:::decision
    D1 -->|Specification| R1["執行 Grounded Answer＋顯示回答"]:::response
    D1 -->|Other clear intent| R2["攜帶 Context 交給既有流程"]:::response
    D1 -->|Unclear| R3["顯示一個最小澄清問題"]:::response
    S2 -->|Invalid／error| X1["不送出或保留輸入"]:::fail
  end
  U1 -. "① Ask" .-> S1
  S1 -. "② Input ready" .-> U2
  U3 -. "③ Submit" .-> S2
  R1 -. "④ Answer" .-> U4
  R3 -. "④ Clarify" .-> U5
  U5 -. "⑤ Resubmit" .-> S2
  R2 -. "④ Handoff" .-> U6
  X1 -. "Retry input" .-> U2
```

## System Reference：Grounded Answer

```mermaid
flowchart LR
  subgraph SYSTEM["SYSTEM REFERENCE ONLY｜沒有新的 User Action"]
    direction LR
    S1["Context＋question contract＋source bindings"]:::system --> D1{"必要 Facts 可綁定？"}:::decision
    D1 -->|Yes| S2["Facts／Claims plan＋S1–S3"]:::system
    D1 -->|No／Partial| F1["只保留 source-bound Facts"]:::fallback
    S2 --> S3["Source-bound generation／hydration"]:::system
    S3 --> D2{"Deterministic validation？"}:::decision
    D2 -->|Pass| R1["顯示可信回答"]:::response
    D2 -->|Fail| F1
    F1 --> R2["顯示可確認內容＋依變條件＋查證步驟"]:::response
    S1 -->|Timeout／service error| X1["暫時無法回答；保留 Context"]:::fail
  end
```
