# User Flows — Test

## Flow：Ask a question

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION"]
    direction LR
    U1["Select content"]:::user --> U2["Submit question"]:::user
    U2 ~~~ U3["Read answer"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW"]
    direction LR
    S1["Resolve context"]:::system --> D1{"Valid?"}:::decision
    D1 -->|Yes| R1["Show answer"]:::response
    D1 -->|No| X1["Show error"]:::fail
  end
  U2 -. "Submit" .-> S1
  R1 -. "Answer" .-> U3
  X1 -. "Retry" .-> U2
```
