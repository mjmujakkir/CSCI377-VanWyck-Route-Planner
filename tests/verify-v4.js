// Verify the actual embedded WebAssembly engine in the recovered V4 HTML.
// Run from repository root: node tests/verify-v4.js
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const html = fs.readFileSync(path.join(__dirname,'../docs/Map_Preview_V4.html'),'utf8');
const start = html.indexOf('<script>const D=') + '<script>const D='.length;
const wasmStart = html.indexOf('const WASM=',start);
const D = JSON.parse(html.slice(start,wasmStart).trim().replace(/;$/,''));
const wasm = html.slice(wasmStart+'const WASM='.length,html.indexOf(';',wasmStart)).trim().slice(1,-1);
const names = new Map(D.locations);
function hav(a,b) {
  const rad=Math.PI/180,p=a[1]*rad,q=b[1]*rad,dl=(b[0]-a[0])*rad;
  const z=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(dl/2)**2;
  return 6371000*2*Math.asin(Math.sqrt(Math.min(1,z)));
}
function reference(a,b,speeds) {
  const dist=new Float64Array(D.nodes.length).fill(Infinity), inQ=new Uint8Array(D.nodes.length);
  const q=[a]; dist[a]=0; inQ[a]=1;
  for(let i=0;i<q.length;i++) {
    const u=q[i]; inQ[u]=0;
    for(let e=D.offsets[u];e<D.offsets[u+1];e++) {
      const v=D.targets[e], mph=D.slots[e]>=0?speeds[D.slots[e]]:D.mph[e];
      const c=dist[u]+D.meters[e]/(mph*.44704);
      if(c<dist[v]-1e-10) {dist[v]=c;if(!inQ[v]){inQ[v]=1;q.push(v)}}
    }
  }
  return dist[b];
}
(async()=>{
  const {instance}=await WebAssembly.instantiate(Buffer.from(wasm,'base64'));
  const e=instance.exports;
  assert(e.setup(D.nodes.length,D.targets.length));
  const set=(Type,ptr,values)=>new Type(e.memory.buffer,ptr(),values.length).set(values);
  set(Int32Array,e.offsets_ptr,D.offsets);
  set(Int32Array,e.targets_ptr,D.targets);
  set(Int32Array,e.links_ptr,D.slots);
  set(Int32Array,e.motorway_ptr,D.motorways);
  set(Float64Array,e.meters_ptr,D.meters);
  set(Float64Array,e.mph_ptr,D.mph);
  e.set_avoid_highways(0);
  set(Float64Array,e.straight_ptr,D.nodes.map(n=>hav(n,D.nodes[D.goal])));
  console.log('Nodes:',D.nodes.length,'Edges:',D.targets.length,'Intersections:',D.intersectionCount);
  console.log('Start:',names.get(D.start),'End:',names.get(D.goal));
  console.log('band,algorithm,minutes,edges,nodes_processed,mean_microseconds');
  for(const [band,speeds] of Object.entries(D.bands)){
    assert(e.set_scenario(...speeds));
    const expected=reference(D.start,D.goal,speeds), costs=[];
    for(let mode=0;mode<3;mode++){
      assert(e.run_route(D.start,D.goal,mode),'Route not found');
      const seconds=e.travel_seconds(), edges=e.path_length()-1, visited=e.nodes_processed();
      costs.push(seconds);
      const t=performance.now();
      for(let i=0;i<20;i++)assert(e.run_route(D.start,D.goal,mode));
      console.log([band,['BFS','Dijkstra','A*'][mode],(seconds/60).toFixed(6),edges,visited,((performance.now()-t)*1000/20).toFixed(2)].join(','));
    }
    assert(Math.abs(costs[1]-expected)<1e-4,'Dijkstra differs from independent reference');
    assert(Math.abs(costs[2]-expected)<1e-4,'A* differs from independent reference');
    assert(costs[1]<=costs[0]+1e-4);
  }
  console.log('PASS: all four scenarios agree with independent shortest-path reference.');
})().catch(err=>{console.error(err);process.exitCode=1});
