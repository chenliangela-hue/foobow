import test from 'node:test';
import assert from 'node:assert/strict';
import { shoreDepth } from '../prototype/app/shore.mjs';

test('the swimming silhouette stays below the distant shoreline even during a turn',()=>{
  for (const [width,height] of [[350,400],[1096,410],[1096,490],[768,330]]) {
    for (const scale of [.32,1,1.14]) {
      const size=Math.min(width*.12,height*.2)*scale;
      for(let i=0;i<=36;i++) {
        const heading=i*Math.PI/18;
        const apparentLength=Math.abs(Math.sin(heading))*1.5*size*.6;
        for(const y of [.4,.52,.63,.8,.86]) {
          const at=shoreDepth(y,heading,size,height);
          assert.ok(at*height-apparentLength>=.51*height);
          assert.ok(at*height+apparentLength<=height);
        }
      }
    }
  }
  assert.equal(shoreDepth(.68,0,80,400),.68);
});
