'use strict';
function clampScore(value, fallback=null) {
  const n=Number(value);
  return Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):fallback;
}
function parseJsonObject(value) {
  if(typeof value!=='string') return null;
  try { const parsed=JSON.parse(value); return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:null; }
  catch (_) { return null; }
}
module.exports={clampScore,parseJsonObject};
