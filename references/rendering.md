# Local rendering guide

## Start clean

From the installed skill root, run `node scripts/new.cjs ../my-first-short` with a new destination outside the skill. Choose an absolute path to put the film in your usual project folder. This copies the drawing assets, scripts, references, tests, package files and notices. Work in the copy. Keep personal media separately.

~~~sh
cd ../my-first-short
node --version
ffmpeg -version
ffprobe -version
npm ci --ignore-scripts
npm test
~~~

Use Node.js 20+ and recent FFmpeg and ffprobe. Install the matching browser with `npx playwright-core install chromium`. Alternatively set the executable path for the current terminal. Adapt the path to your machine.

~~~powershell
$env:MAP_BROWSER = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
~~~

~~~sh
export MAP_BROWSER="/usr/bin/chromium"
~~~

Open `assets/preview.html` locally. It draws the same scene without the voice envelope or sound. The real-time preview can skip frames on slow machines. Step with arrows for exact poses. Changes to source files require a reload.

## Move from the example to a new film

1. Copy [the production record](../assets/production-record.md) into your work notes. Read the dialogue aloud. Mark the first and last consonants, important silences and contact moments. Get approval for any paid recording. Prepare one aligned, dry dialogue file with the gaps already in place.
2. Set [timeline.js](../assets/timeline.js). Use integer frames at 30 fps. A 38-second film has 1,140 frames numbered 0 through 1,139. A word starting at 2.4 s starts at frame 72. Round times once, then check the recording by ear. Each frame corresponds to 1,600 audio samples at 48 kHz.
3. Replace the action in [scene.js](../assets/scene.js). Keep the function signature and return a drawing function of frame, hook and caption visibility. Use [the stage guide](direction.md). Write the action and camera for both openings. Give every new character a flag painter and a matching speaker ID. Align map contact, eye movement and effects with the recording. The demo's flip and masked thief are specific to its script.
4. Rework the transition. The example reveals frame zero in a growing circle during the final eight frames. A motivated wipe, match cut or moving prop may work better. Set `iris` to zero for a direct cut. Keep the last syllable clear. Confirm the first caption never flashes early enough to spoil the payoff.
5. Run tests, render both drafts, review, then render the better opening at full resolution. The first run of a command owns its output directory. Every revision needs a fresh `--out` path. Save the corresponding sources for old versions.

### Timeline contract

| Field | Meaning |
|---|---|
| `fps`, `frames` | 30, then 30–5400 total frames |
| `iris` | Count of tail frames reserved for the return, zero to half the film |
| `cues` | Ordered, nonoverlapping rows like `[12, 30, 'poland', 'Mine!', true]`. Frame 12 through 29 inclusive. Optional emphasis is last. No cue may enter the reserved tail |
| `sounds` | Rows like `[12, 'pop', 0.20]`. Choose tap, pop, ding or swipe with linear gain above zero and at most one |

Captions are burned in and also written to SRT for editing. Do not display both layers together. Use short readable chunks. Speak only the words, omitting acting tags. Use the active cue to select a character and the voice energy envelope to drive mouth movement. This is amplitude-based motion. Check phonemes, pauses and speaker attribution yourself. System font metrics vary. Split any caption that fails the width check.

## Render

For production use [the two-round command](review.md#run-both-rounds-in-one-version-folder). The following lower-level commands render individual tests.

~~~sh
npm run draft
npm run draft -- --hook B
npm run render -- --hook B
npm run check -- out/master-B
~~~

For custom inputs, the command below is an example. Replace both paths with your own authorized local media. Use the same stems for both openings and the master.

~~~sh
node scripts/render.cjs --draft --hook A --voice "../media/dialogue.wav" --music "../media/score.wav" --out out/v2-rough-A
node scripts/render.cjs --hook A --voice "../media/dialogue.wav" --music "../media/score.wav" --out out/v2-master-A
~~~

Both inputs are optional. Supply a single dialogue stem starting at timeline zero and a music stem covering the entire cut. The mixer converts inputs to mono, trims music to length, lowers music under speech and adds synthesized effects. It rejects dialogue longer than the cut or music shorter than it beyond one frame of tolerance. It also rejects a near-clipping mix. Adjust the sources first. For further control see [sound.cjs](../scripts/sound.cjs). An effects-only render deliberately raises a review warning. There is no bundled speech service, musical recording or automatic transcription.

## Recover from failures

- **Missing browser** · Check the path in this terminal or install Chromium after npm ci. A browser directory alone is insufficient.
- **Encoder or probe failure** · Check both binaries on PATH and `ffmpeg -encoders` for libx264 and AAC. Use a build supporting `-fps_mode`.
- **Wrong country or clipped map** · Inspect available keys in [borders.js](../assets/borders.js). Generalized polygons can omit small places. Use a documented marker, inset or suitable licensed data.
- **Bad cue or cropped caption** · Check exclusive ends, visual width and the reserved loop frames. Update scene timing when splitting dialogue.
- **Stale receipt** · Restore the matching recipe or render a new cut. Never edit hashes to clear a review. Rechecking rebuilds machine artifacts in the selected output folder. Preserve the original review.
- **Hold after rendering** · Read [Review](review.md). A successful encode can still have a late sound, an unreadable joke or a bad join.
