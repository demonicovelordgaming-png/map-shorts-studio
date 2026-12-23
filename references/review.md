# Review the actual film

Keep the source, approved performance, render folder and [production record](../assets/production-record.md) together by version. Write down the largest remaining risk before defending a cut. Check previously approved sections again after timing changes. Stop at analysis when asked for critique only.

## Before committing to a performance

- Draw the start, first response, strongest reversal and payoff without dialogue. Can someone name what was lost, who wants it back and what the clever player noticed?
- Check the map fact independently. Apply the rule to every actor. Run the story backward from the punchline. Give each tactic a visible cause. Reject an ending that requires a fresh rule.
- Underline the line where an attentive viewer can first name the outcome. If there is a long wait after it, conceal the decisive information or pay it off immediately. A second trip around the same route needs a new decision.
- Read aloud at the intended pace. Mark breaths, interruptions, a quiet contrast and the one line worth shouting. Cut redundant introductions. Test the strongest objection to the favorite idea. Record the fix before recording.

## Round one · Full rough cut

Use comparable reference films only when accessible. Choose by premise and form. If a view threshold matters, record the source, count and observation date. Watch the full scene and line up the common action. Compare seconds to first consequence, opponent response, geographic reveal, point of certainty and last meaningful frame. Never invent reference counts or claim an unavailable comparison.

| Point | Try to disprove the cut |
|---|---|
| Frame 0 and the next frame | On mute, identify the affected country and the action. Does anything consequential move besides the camera or text? |
| 1–3 s | Point at the visual equivalent of the spoken verb. Does the victim react before the explanation ends? |
| 3–5 s | What can fail now? A title card, recap, rule list or new introduction can stop the story here. |
| 5–10 s | Does a choice alter the next move? Cut the second example. If nothing changes, replace it with an opponent's tactic. |
| Middle, every exchange | Track the prop, border and right to act. Pause on a random frame and identify why the camera is there. Check the weakest quiet stretch as carefully as the loudest. |
| Last third | Freeze after the apparent winner celebrates. Ask for a prediction. Is there still a player capable of changing it? |
| End and replay | Count frames between certainty, payoff and cut. Check the last sound against the first. Watch two wraps. |

Use only times present in the film. Compare openings A and B at the same phone size with captions off, then with equal audio. Inspect the entire winning rough at speed. Reject decorative motion, foreground clutter, unreadable changes of ownership, idle listeners and dialogue that explains a finished joke. Record a timestamp for the better opening and a specific reason the other lost. Repeat this round after any meaningful change.

## Run both rounds in one version folder

~~~sh
node scripts/produce.cjs --out out/episode-v1 --hook A
~~~

Supply `--voice` and `--music` for your own media on each invocation. The first run renders A and B, then creates `out/episode-v1/draft-A/review.json` and exits 2. Compare both cuts and record the comparison in the chosen draft. To select B rerun with `--hook B` to initialize its form. Empty forms for the other opening are ignored.

After filling the chosen form, rerun with the winning hook and the same inputs. It checks both drafts and the chosen review before building the matching master. Complete the master's separate form and rerun for the final scan and review check. Any change to the drawing recipe, dialogue file or music requires a new version directory. A partially written take needs investigation. Use a new version if you must rebuild. No evidence is filled automatically.

## Round two · Encoded master

The renderer runs the scan after encoding. To rerun it and open the evidence form, use the actual output directory. The same commands work on a draft. Initialize only once per version.

~~~sh
npm run check -- out/master-A
node scripts/review.cjs out/master-A --init
~~~

| Evidence | What to inspect |
|---|---|
| `receipt.json` | SHA-256 fingerprints of the selected recipe files, MP4 and optional inputs. Compare with the version you intended to export. Keep external stems separately. |
| `scan.json` | Stream format, duration, decoded frame and sample counts, first change, wrap change, onset, peak, errors and warnings. Its editorial field always starts unreviewed. |
| `frames.csv` | Every frame, time, change in a reduced 90 × 160 grayscale view and scheduled cue index. A large change can be an unwanted flash. A small change can be a meaningful glance. |
| `sheet-001.jpg` onward | Every frame in reading order, ten across and six down. Ignore unused cells after the last frame. Open suspect frames and their neighbors at full size. Check pupils, props, masking, text, borders and cut continuity. |
| `levels.csv` | Ten-millisecond mono RMS and sample peaks in dBFS. Listen to low or spiking sections. Use a separate meter for integrated loudness or true peak. |
| `film.srt` | Planned words, start and exclusive end for each cue. Compare every spoken word and the actual burned-in text. The scanner checks the sidecar against the recipe. It cannot hear or read the screen. |
| `join.mp4` | End followed by start, up to two seconds on each side. This is a re-encoded diagnostic. Also play the actual master on repeat. |

To inspect frames 201–204 at native resolution, adapt the path and range. The file counter starts at 1.

~~~sh
ffmpeg -n -i out/master-A/film.mp4 -vf "select=between(n\,201\,204)" -fps_mode passthrough detail-%02d.png
~~~

Check the packet timing if playback stutters. At 30 fps the presentation time of frame 30 should be about one second. The automated stream check measures average rate and decoded counts. Inspect the individual times separately.

~~~sh
ffprobe -v error -select_streams v:0 -show_entries frame=best_effort_timestamp_time -of csv=p=0 out/master-A/film.mp4
~~~

Listen to the voice, effects and score in isolation before judging the encoded mix. To inspect the synthesized effects alone, render an extra draft without optional tracks. Listen for a clipped opening consonant, a click at an edit, a sustained bed disappearing under speech, competing sibilants and a final transient cut in half. Recheck at low phone volume and normal listening level. Hear the actual file on a phone if possible. Disclose when only mono playback or visual meters were available.

Play start to finish at normal speed with sound, again muted at phone size, then audio-only. A reviewer lacking playback can describe inspections of frames or audio samples. Leave unperformed checks open. Two small previews cannot establish a full-resolution pass.

## Decide and retest

Open `review.json` beside the scan. Keep the prompt text unchanged. Each row needs its own observation, frame or time range where relevant, and a decision. On a deliberate silent exercise document how it was judged and why voice was excluded. A missing requested performance remains a blocker. Use `PASS` only after an actual check. For a defect, keep the row open and record it. Example of a retest entry in the *next* version's `defects` array, with a placeholder for the prior hash.

~~~json
{
  "from": "<prior MP4 SHA-256>",
  "problem": "The route label identified the thief before the flip.",
  "status": "FIXED",
  "retest": "Frames 0–235 have no destination label. The name appears at 236 with the face."
}
~~~

~~~sh
node scripts/review.cjs out/master-A
~~~

Exit 2 means hold. Exit 1 indicates an error such as a changed file. Exit 0 confirms a complete record for the identified cut. The tool checks for a technical pass, matching files, distinct evidence text and declared defect closure. It cannot verify claims, detect omitted defects or guarantee appeal. Reviewers carry prior defects forward and decide release. The individual draft and render commands allow experiments before approval. For production the two-round command requires the chosen rough review before generating the master. Release requires both documented rounds and no unresolved issue. Recheck the exact copy after staging.

## Learn without overclaiming

1. Match the upload to the exact exported version and time window. Keep an unmatched upload separate. Record duration, age, distribution, decision to stay, average view duration, average percentage viewed, likes and comments with their denominators. Compare similar lengths and audiences.
2. Read the axis. For a 0–99 percent-position export, sample 12 on a 42-second video represents 5.04 seconds. The last sample is at 41.58 seconds. Do not stretch 99 to 100. Mark the two nearest frames when timing is uncertain.
3. For each interval record percentage-point change and elapsed seconds. A change from 121% to 103% is a fall of 18 points. Replays can lift the opening. This alone cannot identify 18% of unique viewers leaving. Average duration cannot tell you the exit second.
4. Inspect the moments immediately before and inside a drop. Treat a slow reintroduction, solved premise and loop replay as competing explanations. Mark missing curves as pending. Avoid mixing the swipe decision with the retention curve.
5. Change one thing next time. For instance, start the counter-move during the first sentence. Compare the 3–5 and 5–10 second changes at similar ages. Record what would weaken the hypothesis. Performance targets remain goals until measured.
