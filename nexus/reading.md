## Reading (for future agents)
- **Elinor** is an instance: the repos that hold an `instance.json`, met on one log. pharos makes, starts, talks with and updates one (`instance/README.md` there). No repo holds her, no part runs alone as her, and the parts are not put together by hand.
- One reading path: Panini, `readDocument` in `reader/reading.js`; `readFull` (`reader/reading-full.js`) composes claims, notes and acts on it. Read Panini's `HOW-WE-READ.md` and `CANON.md` before touching reading.
- Read whole documents. Never `lexicon: false` (`readFull` defaults to it, so pass `lexicon: "hyperlexicon"`), never a degraded read, never your own tokenizer, parser or word-list reader.
- Check the result's gaps, `aliasReport` and the capacities used (`capacitiesOf`). A gap is a failure to fix, not to hide; a clean gap list is not proof.
- The hyperlexicon is asked over loopback through janus's door. The instance's start (`node parts/pharos/instance/start.mjs`) starts it (`door` in janus's `instance.json`, http://127.0.0.1:11460) and hands it to the reader as `HL_DOOR`. Do not start it by hand: that is a second dictionary. With none answering, a read names `hyperlexicon_unanswered`: start the instance, do not switch the hyperlexicon off.
- Natural-language mechanics go in Panini. General, experience-based work that runs in EOT (or gets us there) goes in khora, janus or penelope and writes to that instance's shared pharos log.
- A full read's environment is made by the instance's start from each part's `env` and kept in its `run/env.json`. Do not set it by hand.
