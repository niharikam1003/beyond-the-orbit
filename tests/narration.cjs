// Run with @electric-sql/pglite available via NODE_PATH. No network access.
const { PGlite } = require("@electric-sql/pglite");
const ts = require("typescript");
const fs = require("node:fs");
const assert = require("node:assert/strict");
require.extensions[".ts"] = (m, path) => m._compile(ts.transpileModule(fs.readFileSync(path,"utf8"), {
  compilerOptions:{ module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText, path);
const { POST, GET } = require("../app/api/narration/route.ts");
const db = new PGlite();
process.env = { NODE_ENV:"production", NARRATION_ENABLED:"true", OPENAI_API_KEY:"fake-private",
  NEXT_PUBLIC_SUPABASE_URL:"https://mock", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:"public",
  NARRATION_SUPABASE_SECRET:"test-secret" };
let calls = 0, mode = "", content = {skills:[{name:"Coding",skills:[]}],certifications:[]};
global.fetch = async (url, opts) => {
  if (url.startsWith("https://mock/rest/v1/portfolio")) return Response.json([{content}]);
  if (url.endsWith("/rpc/orbit_narration")) {
    return Response.json((await db.query("select public.orbit_narration($1::jsonb) as r",[JSON.parse(opts.body).p])).rows[0].r);
  }
  calls++;
  assert.equal(url,"https://api.openai.com/v1/responses");
  const body = JSON.parse(opts.body);
  assert.equal(body.max_output_tokens,500);
  assert.equal(body.model,"gpt-4o-mini");
  assert.ok(opts.signal && Buffer.byteLength(body.instructions+body.input)<3000);
  if (mode==="timeout") throw new DOMException("timeout","TimeoutError");
  if (mode==="error") return new Response(null,{status:500});
  const o = mode==="excess" ? 501 : 10;
  return Response.json({status:"completed",usage:{input_tokens:100,output_tokens:o,total_tokens:100+o},
    output:[{content:[{type:"output_text",text:"A tour."}]}]});
};
async function send(planet="nexus",method="POST",body) {
  const req = new Request("https://example.org/api/narration?planet="+planet,{method,body,headers:{"x-orbit-mode":"overview"}});
  const res = await (method==="POST"?POST:GET)(req);
  const payload = await res.text();
  assert.doesNotMatch(payload,/fake-private|test-secret/);
  return JSON.parse(payload);
}
async function reset() { await db.exec("truncate orbit_private.window_log"); }
async function main() {
  await db.exec("create role anon; create role authenticated; create role service_role;");
  await db.exec(fs.readFileSync("narration-proposal.sql","utf8"));
  const patch = fs.readFileSync("narration-counter-fix.sql","utf8");
  for (const update of patch.match(/update stats[^;]+/gi)) assert.match(update, / where /i);
  await db.exec(patch);
  await db.exec(fs.readFileSync("tests/verify-narration.sql","utf8").replace(/^\uFEFF/,""));
  assert.equal((await db.query("select * from orbit_private.calls")).rows.length,0);
  assert.deepEqual((await send("nexus","GET")).segments,["Coding."]);
  for(const p of ["invalid","nexus&model=x","certifications"]) assert.deepEqual((await send(p)).segments,[]);
  assert.deepEqual((await send("nexus","POST","prompt")).segments,[]);
  assert.deepEqual((await send("nexus","POST","")).segments,["Coding."]);
  assert.equal((await send()).generated,false);
  content.research = [{title:"Study",summary:"Objective text",tools:"Notebook",
    details:"Tools: Notebook\nTechnologies: Python\nStatus: In progress\nStudy notes"}];
  const reading = await send("discovery","GET");
  assert.deepEqual(reading.segments,["Study.","Status: In progress.","Objective: Objective text.",
    "Study notes.","Tools used: Notebook.","Technologies: Python."]);
  assert.deepEqual(await send("discovery"),reading);
  content.research.push({title:"Second study",summary:"New objective",details:""});
  assert.ok((await send("discovery","GET")).segments.includes("Second study."));
  content.research = [];
  assert.deepEqual((await send("discovery")).segments,[]);
  assert.equal(calls,0);
  process.env.NARRATION_PRODUCTION_VERIFIED="true";
  for(const [key,value] of Object.entries({OPENAI_MODEL:"unsupported",OPENAI_API_KEY:"",NARRATION_SUPABASE_SECRET:"",
    NARRATION_TOKENS:"3499",NARRATION_USD:"0.000749",NARRATION_INPUT:"100",NARRATION_OUTPUT:"501",NARRATION_ENABLED:"false"})) {
    await reset();
    const original=process.env[key];
    process.env[key]=value;
    assert.equal((await send()).generated,false);
    if(original===undefined) delete process.env[key]; else process.env[key]=original;
  }
  assert.equal(calls,0);
  await reset();
  await Promise.all([send(),send(),send()]);
  assert.equal(calls,1);
  content.projects=[];
  assert.deepEqual((await send()).segments,["A tour."]);
  assert.equal(calls,1);
  content.skills[0].name="New";
  assert.equal((await send()).generated,true);
  assert.equal((await send()).generated,false);
  assert.equal(calls,2);
  await reset();
  for(mode of ["error","timeout","excess"]) {
    content.skills[0].name=mode;
    assert.equal((await send()).generated,false);
  }
  await send();
  assert.equal(calls,5);
  const rows=(await db.query("select tokens,nusd,state from orbit_private.calls order by ticket")).rows;
  assert.deepEqual(rows.map(r=>Number(r.tokens)),[110,110,3500,3500,601]);
  assert.equal(Number(rows[0].nusd),21000);
  await reset();
  const args={id:"other",action:"reserve",enabled:true,input_cap:3000,output_cap:500,tokens:1000000,money:2000000000};
  for(let j=0;j<31;j++) await db.query("select public.orbit_narration($1::jsonb)",[{...args,client:String(j)}]);
  assert.equal((await db.query("select * from orbit_private.window_log")).rows.length,30);
  await db.close();
  console.log("Passed route, cache, rate, budget and failure checks with in-memory Postgres and 5 mocked generations.");
}
main().catch(e=>{console.error(e.message,e.stack?.split("\n")[1]);process.exitCode=1});
