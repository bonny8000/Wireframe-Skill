# Expense Claim — User Flows

A second worked example, deliberately unlike the Selection-to-AIA one: a plain
CRUD form, no assistant, no side panel, no text selection, and a flow that moves
between three different screens rather than showing one screen in several
states. It exists so the system is exercised outside the project it was first
built for — if a change breaks generic form flows, this example fails first.

Regenerate every artifact in this folder with `npm run build:examples`.

## Flow 1: Submit an expense claim

The user opens their claims list, fills a new claim, submits it, and sees the
claim appear in the list as Pending.

```mermaid
flowchart BT
  subgraph USER["LINE 1 — USER ACTION｜what the user does"]
    direction LR
    U1["Open claims list"]:::user --> U2["Start a new claim"]:::user
    U2 ~~~ U3["Fill amount, date and category"]:::user
    U3 ~~~ U4["Submit the claim"]:::user
    U4 ~~~ U5["See the claim in the list"]:::user
  end
  subgraph SYSTEM["LINE 2 — SYSTEM FLOW｜automatic／background／UI"]
    direction LR
    S1["Load this user's claims"]:::system --> D1{"Any claims yet?"}:::decision
    D1 -->|Yes| R1["Show the list"]:::response
    D1 -->|No| R2["Show the empty state"]:::response
    S2["Validate the required fields"]:::system --> D2{"All fields valid?"}:::decision
    D2 -->|No| X1["Mark the fields that need fixing"]:::fail
    D2 -->|Yes| S3["Post the claim"]:::system
    S3 --> D3{"Accepted?"}:::decision
    D3 -->|Yes| R3["Add the row with status Pending"]:::response
    D3 -->|No| X2["Keep the form and everything typed"]:::fail
  end
  U1 -. "① Open" .-> S1
  R2 -. "② Empty state" .-> U2
  R1 -. "② List" .-> U2
  U4 -. "③ Submit" .-> S2
  R3 -. "④ Claim added" .-> U5
  X1 -. "Fix and resubmit" .-> U3
  X2 -. "Retry" .-> U4
```
