// [first frame, exclusive end, speaker, visible words, optional emphasis]
'use strict';
const timeline = {
  fps: 30, frames: 270, iris: 8,
  cues: [
    [0,13,'narrator','Imagine'],
    [13,32,'narrator','Europe played'],
    [32,59,'narrator','capture the flag!',true],
    [59,73,'poland','HEY!',true],
    [73,101,'poland',"That’s mine!"],
    [105,126,'thief','Oh yeah?'],
    [126,151,'thief','Which color’s'],
    [151,173,'thief','on top?'],
    [175,191,'poland','White!',true],
    [191,208,'poland','And the bottom’s—'],
    [222,235,'poland','Oh.'],
    [236,262,'poland','Sorry, Monaco.',true]
  ],
  // [impact frame, synthesized effect, linear gain]
  sounds: [[0,'swipe',.32],[7,'pop',.24],[24,'swipe',.17],[51,'tap',.30],
    [60,'pop',.21],[97,'tap',.16],[129,'pop',.10],[174,'tap',.15],
    [202,'swipe',.28],[217,'pop',.22],[236,'ding',.19],[263,'swipe',.12]]
};
if(typeof module!=='undefined') module.exports=timeline;
else window.story=timeline;
