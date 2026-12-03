---
title: Six chains, one database, and a lot of patience
date: 2026-11-05
summary: The story of building indexers for Tron, TON, Ethereum, Solana, Bitcoin and Spark, and the lessons that came out of trying to make six different chains feel like one system.
tags: [blockchain, indexers, postgresql]
---

Every blockchain tells its story in its own language. Bitcoin counts coins as unspent outputs. Ethereum keeps accounts with balances. Solana packs many instructions into one transaction. Tron, TON and Spark each have their own quirks. When a product asks a simple question, such as "how much did this user tip last week?", the answer has to come from all of them at once.

That was the problem behind the Tip Jar Wallet at Tether, a wallet for micro-tipping in BTC and USDT. Users did not care which chain their tip travelled on. The data still had to be right on every one of them.

## Chapter one: the naive version

The first idea is always the same. Write one loop per chain. Fetch the next block, parse it, insert the rows, repeat. For a single chain, this works well enough to feel finished.

Then the second chain arrives, and the loops start to diverge. One stores amounts in whole units, another in base units with a different number of decimals. One names the sender field `from`, another `source`, and a third does not have a sender at all in the usual sense. By the time all six are running, each loop has its own corner cases, and nobody can say with confidence what the database means.

## Chapter two: one shape for every event

The turning point was deciding that the chains should speak to the rest of the system in one shape. Each chain got an adapter. Its job was to fetch blocks and turn what it found into events with the same fields: who moved what, how much, when, and in which block.

Every difference lived in the adapter. A Bitcoin UTXO did not have to pretend to be an Ethereum balance. The storage layer and the product code only ever saw the common shape. Adding a seventh chain would mean writing one more adapter, not reading six old loops to find where the rules had drifted.

The events went into PostgreSQL, with enough detail to answer the questions the product asked. The raw blocks were kept for a while as well. If a normalisation rule turned out to be wrong, the fix was to reprocess the stored data rather than to fetch every chain again.

## Chapter three: the restart

Indexers get restarted. Deploys happen. Processes crash. Networks drop for a few seconds and come back. Any of these can happen in the middle of a batch.

Picture a restart halfway through a batch of blocks. Some of the events are written, and some are not. Without a record of progress, the indexer either skips the rest or starts again from the beginning and counts the first part twice. Both are wrong, and both are hard to spot.

The fix was small and strict. Each indexer records the last block it has fully processed, and it writes that checkpoint in the same transaction as the events it produced. Either both land or neither does. After a restart, the indexer resumes from the checkpoint, and nothing is skipped or counted twice.

## Chapter four: the block that disappeared

Here the chains stop agreeing on what final means. Some need several confirmations before a block is safe. Some can reorganise recent blocks, so a transaction you saw a moment ago may vanish from the chain.

The lesson was to treat recent data as provisional. Events near the tip of a chain are written, but they are only marked final once that chain's own finality rule has been met. Until then, a reorg may replace them, so every write has to be safe to repeat. Processing the same block twice should leave the database exactly as it was, not with duplicate rows.

## Chapter five: finding each other

For the peer-to-peer side, the indexer nodes used Holepunch. The goal was for nodes to find and talk to each other without a central relay in the middle. That brings its own story. A node can fall behind, go offline, or come back on a different network. It has to catch up from its own checkpoint and rejoin without someone editing config by hand.

The same discipline from the database applies to the network. Progress is recorded, work is repeatable, and nothing depends on a human remembering the last step.

## The ending

If you are building something similar, this is what the six chains taught me:

- Keep the chain-specific code in one adapter per chain.
- Store the normalised events, and keep the raw data long enough to reprocess it.
- Write the checkpoint in the same transaction as the work it describes.
- Treat recent blocks as provisional until the chain says they are final.
- Make every write safe to repeat.

The chains will keep disagreeing. The system does not have to. For more about the hardware side of a similar project, see [the GPU health checklist](/blog/gpu-health-with-nvidia-smi), or go back to [the blog list](/blog).
