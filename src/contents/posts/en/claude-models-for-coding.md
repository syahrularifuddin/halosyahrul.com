---
title: 'Opus Max Is Not the Best Choice for Daily Coding'
slug: {
  en: 'claude-models-for-coding',
  id: 'model-claude-untuk-coding'
}
date: 2026-12-17
description: 'Fable 5.2 on medium effort is almost as good as Opus 5.5 xhigh at coding, 2.3x faster and cheaper per passed task. A cheat sheet and a Claude Code setup, based on tests from Artificial Analysis.'
keywords: 'claude, claude code, fable 5.2, opus 5.5, sonnet 5.5, haiku 5.5, effort level, terminal-bench, artificial analysis'
tags: ['ai', 'coding']
---

Do you use Opus on max for every coding task? You can get better results in less time.

We compared Claude models with independent tests from [Artificial Analysis](https://artificialanalysis.ai). The best choice for daily coding is not the most expensive one.

> **Effort** is how long the model thinks before it answers. More effort is slower and uses more of your limit.

## The cheat sheet

| When | Model | Effort |
|---|---|---|
| Daily work | Fable 5.2 | medium |
| No tests, or risky for production | Opus 5.5 | xhigh |
| Stuck on a hard bug | Fable 5.2 | high |
| Helpers that only search and read | Haiku 5.5 | low |

**Skip:** Opus 5.5 max, Fable 5.2 xhigh and Sonnet 5.5.

## Five things that surprised us

The first three use Terminal-Bench, the coding test, and compare Fable 5.2 on medium with Opus 5.5 on xhigh. The last two use scores from the Intelligence Index, the general test, so their numbers are not pass rates.

| | Fable 5.2 medium | Opus 5.5 xhigh |
|---|---|---|
| Pass rate | 54.5% | 59.6% |
| Time per task | 6.6 min | 15.4 min |
| Cost per passed task | \$6.97 | \$10.15 |

### 1. Fable medium is almost as good as Opus xhigh at coding

On Terminal-Bench, Fable scores 54.5% and Opus scores 59.6%. Opus solves about 1 more task out of 20.

### 2. Fable medium is 2.3x faster

Fable needs 6.6 min per task, and Opus needs 15.4 min. Opus does not type slower. It thinks 2.4x longer before it answers.

### 3. Two Fable tries take less time than one Opus try

Two Fable tries take 13.2 min, and one Opus try takes 15.4 min. One passed task costs \$6.97 with Fable and \$10.15 with Opus (we calculated this).

### 4. "Max" does not mean best

On the Intelligence Index, Fable high scores 62, and Opus max scores 59. Fable high also costs less (\$9.08 vs \$10.04) and finishes 9 min sooner.

### 5. Some choices are traps

On the Intelligence Index, Fable xhigh scores 62, the same as Fable high, but it costs 63% more. Sonnet xhigh scores 50 in 14.7 min, and Fable medium scores 56 in 6.6 min.

## When to pay more

### Opus xhigh, when no test will catch a mistake

Opus xhigh fails slightly fewer tasks. It fails 40% of Terminal-Bench tasks, and Fable medium fails 45%. When no test will catch a mistake, use Opus xhigh.

### Fable max, when a mistake is very expensive

Fable max gets the highest Intelligence Index score (65). But it costs \$26.54 and 41 min per task, almost 3x Fable high, for 3 more points. Use it only when a mistake is very expensive.

### Haiku, as the cheap helper

Even at max, Haiku costs \$0.41 per task, about 9x less than Fable medium. It also writes 2x faster. Its Intelligence Index score is only 37, so give it search and read work, not decisions.

## Set it up in Claude Code

It takes about 2 minutes.

1. Add the `model` and `modelSettings` keys to `~/.claude/settings.json`, next to the keys already in the file. Do not paste the outer `{ }` a second time. A file with only these two keys looks like this:

   ```json:~/.claude/settings.json
   {
     "model": "claude-fable-5-2",
     "modelSettings": {
       "claude-fable-5-2": { "effortLevel": "medium" },
       "claude-opus-5-5": { "effortLevel": "xhigh" }
     }
   }
   ```

   - `"model"`: each new session starts on Fable 5.2.
   - `"modelSettings"`: Fable runs at medium. When you pick Opus with `/model`, Opus runs at xhigh by itself.

2. If the file has a top-level `"effortLevel"` key, delete it. It gives one effort to every model.
3. Start a new session, then type `/model`. Make sure that it shows Fable 5.2.

### Optional: a Haiku helper for searches

Create `~/.claude/agents/scout.md` with this text:

```markdown:~/.claude/agents/scout.md
---
name: scout
description: Use proactively for read-only lookups - find files, find where code is defined or called, read logs, collect grep or git output. Not for decisions, reviews, or edits.
model: claude-haiku-5-5
effort: low
tools: Read, Grep, Glob, Bash
---

Find facts and report them with file:line. Do not edit files and do not judge whether something is a bug.
```

Claude can then give search work to scout, which runs on Haiku. Your main session stays on Fable. To force it, write "use scout to find ...".

One caveat: Bash lets scout run any command, so "do not edit files" is a request, not a lock. If you want it truly read-only, remove Bash from `tools`.

### Try it for one week

Use this change for one week on your own tickets. If Fable fails more often than Opus did for you, change the `"model"` line back.

## Sources

All numbers come from [Artificial Analysis](https://artificialanalysis.ai). Scores and costs come from the general test (Intelligence Index v5.0.2). The Terminal-Bench numbers come from the coding test. Cost per passed task = cost per task ÷ Terminal-Bench pass rate.

- [Fable medium vs Opus xhigh, coding tests (Terminal-Bench, failure rate)](https://artificialanalysis.ai/models/comparisons/claude-fable-5-2-medium-vs-claude-opus-5-5-xhigh)
- [Fable 5.2, all effort levels (medium, high, xhigh, max)](https://artificialanalysis.ai/models/claude-fable-5-2)
- [Opus 5.5 xhigh and max](https://artificialanalysis.ai/models/claude-opus-5-5-xhigh)
- [Sonnet 5.5](https://artificialanalysis.ai/models/claude-sonnet-5-5)
- [Haiku 5.5](https://artificialanalysis.ai/models/claude-haiku-5-5)
