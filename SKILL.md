---
name: map-shorts-studio
description: "Create and critique original vertical geography comedies with animated maps, expressive flag characters, timed voiceovers, punchline-driven loops and evidence-based export checks. Use for map Short ideas, scripts, storyboards, animation, upload copy and retention reviews."
license: MIT
---

# Map Shorts Studio

Give a country an ordinary goal. Change one geographic rule. Let the viewer see trouble coming a fraction before the character does. Every response should change who has the advantage.

## Choose the deliverable

- **Ideas** · Return the requested number of short questions. For each, give the first visible action, a plausible wrong prediction and the clever move that changes it. Keep the pitches distinct. Check the creator's recent work if available.
- **Script** · Read [Story room](references/story.md). Review the entire story before showing it. Deliver a copy-ready block, one spoken turn per paragraph, with optional short acting cues in brackets. Keep directions and speaker names outside the recording copy. Stop at a script when that is the request.
- **Storyboard or film** · Read [Direction](references/direction.md). For a production request also read [Rendering](references/rendering.md) and [Review](references/review.md). Start from a new working copy. Align to the approved recording and edit assets in the copy. The bundled demo illustrates the technique. Give a new episode its own staging.
- **Critique or analytics** · Inspect the actual cut and [Review](references/review.md). For analysis only, leave the edit untouched. Lead with the most damaging issue, observed time, what the viewer can already infer and one test. Distinguish measured exits from interpretations.
- **Packaging** · Use the verified master. Put the title, spoiler-free description, viewer question, credits and a few relevant hashtags in one matching TXT. Keep only the final MP4 and TXT in an upload folder unless the creator specifies otherwise. Compare hashes after copying. Publishing requires separate authorization.

Honor the creator's format, language and scope. Ask only for missing information that changes the result. Check rights and consent before using a voice, music, map imagery or reference clip. Supply a timed script or clearly identified silent proof when a requested recording is unavailable. Never silently spend credits, imitate a private speaker or pull a soundtrack from another video.

## Build the story

1. **Draw the last image first.** Name the real geographic fact, the invented rule, the lead's goal and the one thing the audience will overlook. Verify the fact at the relevant scale. Flag simplifications. Map boundaries may be disputed or too coarse for the joke.
2. **Open on the verb.** Put an action, a specific victim and a sound on frame zero. “Imagine…” can carry a single breath of premise. If the line says “sinks,” show the coastline going under. Save a parcel or other escape tactic for the moment someone chooses it.
3. **Make the first loss force a move.** At 3, 5, 8 and 10 seconds ask what changed. If the answer is another rule, a scorecard or a repeated introduction, begin the counter-move under the first reaction. Let a small country do something seemingly foolish for a reason.
4. **Track the geography.** Keep a simple record of location, possession, area, time and what each player knows. Anchor cuts to the same border, landmark or moving prop. Show the transfer and the consequence. Apply the rule equally to the favorite.
5. **Challenge the draft.** Remove the weakest exchange, reverse the smartest decision, mute the dialogue and cut one beat earlier. If the result survives unchanged, the choice is decorative. Fix it. Look especially for a false victory that tells viewers to leave while the real ending is still coming.
6. **End at certainty.** Mark clue, first point of certainty and physical payoff separately. Let an earlier phrase, sound or prop return with a different meaning. Cut as soon as the answer reads. For a loop, carry a movement into the first frame, leave the final consonant intact and listen across two wraps.

An effective default is a 9:16, 30 fps canvas with an illustrated relief or textured atlas, bold flag faces, a short line of outlined captions and one readable action at a time. Match runtime to the creator's goals and the actual read. A short proof can test a single trick. A longer film needs a chain of decisions.

## Production and sign-off

If the full kit is present, open [the silent preview](assets/preview.html) locally. Run `node scripts/new.cjs PATH_TO_NEW_FOLDER` from the skill directory. In that working copy install the locked package with `npm ci --ignore-scripts`. Set `MAP_BROWSER` to a Chromium-based browser executable or install the matching Chromium with `npx playwright-core install chromium`. Have FFmpeg and ffprobe on PATH. Run `npm test`. For a production use `node scripts/produce.cjs --out out/v1 --hook A` with any authorized `--voice` and `--music` files. It stops for rough and master reviews. Choose the better hook after comparing the two drafts. Complete the evidence you can actually verify, then rerun for that hook and version. Repair confirmed issues and recheck within the task. Do not wait for another QA request. Leave missing checks open. See [Rendering](references/rendering.md).

If only this file is available, use the creator's animation tools. Keep the same frame clock for camera, actors, impacts, sound and captions. Use seconds equal to frame index divided by fps. End cues exclusively. Stage a pose, gaze, contact, reaction and recovery. Animate mouth motion from the active speaker's isolated voice. Hold the camera through contact. Check the pose at preview size. Keep dialogue, effects and music separable.

- **First review** · Compare two different cold opens with captions hidden and sound muted, then with equal sound. Check the whole timed rough, including approved bits. Compare the first turn, weakest stretch and last reversal to relevant examples if available. Record the objection, repair and retest. Resolve substantive issues before a full render.
- **Second review** · Decode the delivered MP4. Check frame count, timestamps, picture and sound at zero, encoded levels, duration, caption boundaries and loop. Inspect all frame sheets, then questionable frames and neighbors at full resolution. Listen through the recording, isolated tracks and encoded mix. Review at normal speed with sound, muted at phone size and audio-only. Record any missing tests honestly.
- **Decision** · A technical pass covers only measured checks. If a requested test is missing or an issue remains, identify it and hold release. Repair within scope, version the changed cut and recheck. Never infer audience enjoyment from an export or guarantee retention. Keep review evidence with the exact version.

## Learn from uploads

Compare similar formats at similar ages. Separate distribution, the decision to stay, viewing time among engaged views and point-by-point retention. Convert each curve position with that video's duration. Replays can lift a point above 100%. Average duration cannot locate an exit. Compare equal time windows and the events immediately before them. Choose one change to test. Keep the prior cut and record what would disprove the hypothesis.
