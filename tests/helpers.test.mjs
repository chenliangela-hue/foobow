import test from 'node:test';
import assert from 'node:assert/strict';
import {listenForBrowser} from './helpers.mjs';

test('the test server moves on when the system offers a port that browsers refuse', async () => {
  const offered = [6667,6566,8123]; let port, closed = 0;
  const server = {listen(_,__,done){port = offered.shift();done();},close(done){closed++;done();},address:()=>({port})};
  assert.equal(await listenForBrowser(server),8123);
  assert.equal(closed,2);
});
