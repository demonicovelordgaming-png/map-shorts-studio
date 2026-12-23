# Directing the map

## Make geography do work

Use the real coastline, neighbors and islands for orientation. Identify the exact shared edge or crossing that makes a move possible. Check politically sensitive boundaries with appropriate contemporary sources. Mark invented geography and deliberately enlarged places in production notes. For tiny actors, show the real pin before enlarging the badge. If land changes hands, keep the old outline briefly, animate the moving edge and update the owner only at the agreed contact.

The included atlas is generalized. It has no roads, elevation, cities or precise legal boundaries. A place name in the data may differ from everyday usage. Look up the actual key. For an unrepresented island or an enclave, use a researched inset or a clearly stylized marker. The demo is a regional flat map. A polar shot, globe, date-line route or area comparison needs its own projection. Never infer physical area from the pixels in this view.

## Block a scene

1. Hide text and audio. Freeze frame zero. The victim, route and scale difference must be visible before anyone reads a label. Put the triggering event in progress. A zoom over an idle Earth supplies no decision.
2. Keep one fixed landmark while moving from a wide relationship to a personal consequence. Pan with a trajectory. Stop for impact. Pull back only when new distance or shape explains the problem. Preserve left and right unless the reversal is the point.
3. Animate the listener during the speaker's last few words. Lead the turn with pupils, then head, then body. A quiet suspicious glance can be more informative than a second shout.
4. At 30 fps try 3–6 frames of anticipation, 1–2 of clear contact, 4–8 for the first reaction, then an uneven recovery. Change the timing for weight and distance. Hold a planted foot in map coordinates or attach a hand to the same prop anchor in both shots.
5. Reframe a callback from the original angle with one detail changed. Let the audience discover a contradiction without an explanatory overlay.

## Draw in the bundled stage

[stage.js](../assets/stage.js) exposes `createStage(canvas, BORDERS)`. See [scene.js](../assets/scene.js) for a complete composition. Each frame begins with `begin()`, then map, geographic consequences, prop paths, bodies, hands, impacts and captions. The 1080 × 1920 drawing space is constant at all preview resolutions. Start the critical action inside x=80–920 and y=210–1320. Place one line of captions around y=1470. Check the target app's actual overlays.

~~~js
const {begin, map, actor, label, line, ease, mix} = createStage(canvas, BORDERS);
function shot(f) {
  begin();
  const locate = map(10, 50, 42, {France:'#278aca', Germany:'#ffb735'});
  const a = locate(2.35,48.86), b = locate(13.40,52.52);
  const k = ease(f,0,30);
  const x = mix(a[0],b[0],k), y = mix(a[1],b[1],k);
  line([a,[x,y]],'#ffda4b',10);
  actor({x,y,flag:g => {
    ['#194d9f','#fff','#e63744'].forEach((c,i)=>{
      g.fillStyle=c;
      g.fillRect(-100+i*200/3,-65,67,130);
    });
  },look:1,face:k<.8?'happy':'shock'});
  label('Paris to Berlin',510,1470,56);
}
~~~

- `map(longitude, latitude, horizontalPixelsPerDegree, colors, [screenX,screenY])` returns a projection function. Latitude increases northward. The layer draws all included countries. Use a fixed center during close comparisons.
- `actor` accepts x, y, size, angle in radians, flag, face, look and up. A flag array makes horizontal stripes in top-to-bottom order. A painter gets a clipped box from (−100,−65) to (100,65). Add a prop with a separate transform. Eyes respond to look and up in −1…1, with negative up looking upward. Faces include happy, worried, angry, shock and squint.
- Use `talk:null` for listening and 0…1 for a speaker's mouth opening. The included renderer passes a per-frame energy envelope from the isolated voice. Only the current cue's role should speak. The narrator normally stays off camera.
- `at(x,y,scale,radians,draw)` scopes rotation and scale. Label widths throw on overflow. Split a cue instead of hiding a word beyond the edge.
- Keep animation seekable. Compute from frame and cue bounds. Avoid wall-clock logic, unseeded noise and dependence on the preceding frame. Cut back into an earlier movement for the seam. Omit a closing logo that gives viewers a natural exit.
