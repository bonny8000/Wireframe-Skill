# Assistant composer — User Flows

A deliberately small flow whose only subject is the composer: the one control in
any conversational product whose states look nearly identical and mean entirely
different things. It exists to keep the hi-fi layer honest.

It carries no product palette. The board renders on `tokens/hifi-contract.css`
alone, so if the hi-fi components ever start depending on one company's brand,
this example is what breaks.

Regenerate every artifact in this folder with `npm run build:examples`.

## Flow 1: Ask the assistant a question

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜what the user does"]
    direction LR
    U1["Open the assistant"]:::user --> U2["Type a question"]:::user
    U2 ~~~ U3["Send it"]:::user
    U3 ~~~ U4["Read the reply"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜automatic／background／UI"]
    direction LR
    S1["Open the panel with an empty thread"]:::system --> R1["Composer waits; no send control"]:::response
    S2["Accept the keystrokes"]:::system --> R2["Send appears and is live"]:::response
    S3["Request the reply"]:::system --> R3["Composer locks; stop replaces send"]:::response
    R3 --> D1{"Input still enabled?"}:::decision
    D1 -->|Yes| R4["Reply lands; composer waits again"]:::response
    D1 -->|No| X1["Composer inert; no stop offered"]:::fail
  end
  U1 -. "① Open" .-> S1
  R1 -. "② Empty" .-> U2
  U2 -. "③ Keystrokes" .-> S2
  R2 -. "④ Send ready" .-> U3
  U3 -. "⑤ Submit" .-> S3
  R3 -. "⑥ Generating" .-> U4
  R4 -. "⑦ Reply" .-> U4
```
