# Map Shorts Studio

**Turn a geography joke into a vertical animation you can play, edit and check.** This open-source agent skill includes a creative workflow and a local renderer. It takes you from a premise through the spoken read, staging, two rounds of review and a loopable 9:16 export.

![Poland loses a flag to a masked thief, then realizes the flag can be flipped](assets/frames.jpg)

**Try it first.** Download and extract the project. Open [assets/preview.html](assets/preview.html) in your browser from disk, keeping the other files beside it. Press Space, switch between openings A and B, hide captions and try **Loop ending**. Arrows step one frame at a time. This silent nine-second example shows a flag theft with a visual punchline. The rendered version adds synthesized effects.

## Use the skill

Copy the whole folder as `~/.codex/skills/map-shorts-studio` for Codex. On Windows, the equivalent is `%USERPROFILE%\.codex\skills\map-shorts-studio`. Check that `SKILL.md` sits directly inside that folder. Start a new session. For another agent, use its skill directory or point it to [SKILL.md](SKILL.md) and allow it to read this folder. For writing alone you can paste the main file as instructions.

Try one of these prompts.

> Use $map-shorts-studio to pitch five map games where the obvious winner has a disadvantage. Show me the opening action and the decision that changes the outcome.

> Use $map-shorts-studio to write a 35-second script about two countries fighting over the last bridge. Test the ending before showing me the recording copy. Stop before making audio.

> Use $map-shorts-studio to animate my approved script and WAV in a fresh folder. Build two openings, show the better rough cut and explain what still needs checking. Keep the original files intact.

> Use $map-shorts-studio to compare this MP4 with its retention CSV. Separate measured drops from possible explanations. Do not edit the film.

The agent or animator writes a custom scene for each story. The renderer draws that scene frame by frame. Changing dialogue alone leaves the example's actions in place. The skill also works as a production guide with other editors.

## Render the example

Use Node.js 20 or newer with npm, a recent FFmpeg with libx264 and AAC, and ffprobe on PATH. Use a local Chromium browser or install one below. Start in the extracted project root. Pick a working folder that does not already exist.

~~~sh
node scripts/new.cjs ../my-first-short
cd ../my-first-short
npm ci --ignore-scripts
npm test
npx playwright-core install chromium
npm run draft
npm run draft -- --hook B
~~~

Skip the browser download if you set `MAP_BROWSER` to an existing compatible browser executable. Setup downloads dependencies. Rendering uses local files and requires no account, voice API or GPU service.

Play `out/draft-A/film.mp4` and `out/draft-B/film.mp4`. Check the cuts using the [review procedure](references/review.md). To try the full-resolution render of A, run the following in your working folder.

~~~sh
npm run render
node scripts/review.cjs out/master-A --init
~~~

Find the 1080 × 1920 MP4, captions, loop test, contact sheets and scan in `out/master-A/`. The review starts open. The effects-only demo has no recorded voice or background music. [Rendering](references/rendering.md) covers custom scenes, voice, music, versioning and troubleshooting. The tools never publish anything.

## Produce a reviewed film

For a new episode, use the two-round command in your working copy. Replace the example paths with your own. Omit the audio flags for an effects-only exercise.

~~~sh
node scripts/produce.cjs --out out/episode-v1 --hook A --voice "../media/voice.wav" --music "../media/music.wav"
~~~

It builds both drafts and stops for your review. Compare them and select the winning hook with `--hook A` or `--hook B`. Complete that draft's review, rerun the command, check the master and rerun to verify. [How to complete both rounds](references/review.md). The single-render commands above remain available for experiments.

## Make your own

| Work | Start here |
|---|---|
| Pick an idea and cut predictable lines | [Story room](references/story.md) |
| Block a chase, aim the camera and animate the listener | [Direction and drawing API](references/direction.md) |
| Plan shots, record rights and carry defects forward | [Production record](assets/production-record.md) |
| Change timing, roles and impacts | [Timeline](assets/timeline.js) |
| Build the shots and transition | [Example scene](assets/scene.js) and [stage](assets/stage.js) |
| Review the export and interpret analytics | [Review](references/review.md) |

## Contributing

Keep examples original, small and runnable from a clean working copy. Run `npm test` and both draft openings. Explain the visible or audible change and how you checked it. For defects, include the OS, runtime versions, frame number and a minimal reproduction. Keep private recordings, keys, personal paths, published footage and analytics out of contributions.

Original contributions are under [MIT](LICENSE). Keep the [source notices](NOTICE.md) and [world-atlas license](assets/world-atlas-LICENSE.txt) with the project. Verify the rights for every additional asset you distribute.
