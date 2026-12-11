/* ===== 시작 · 새 버전으로 바뀔 때 진행 상황 넘기기 ===== */
function snapshotState() {
  if (!G) return {};
  const c = JSON.parse(JSON.stringify(G));
  if (B && !B.over && B.sent) c.soldiers += B.sent;
  return { G: c };
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(snapshotState);
const startGame = d => boot(d || {});
if (hot && hot.ready) hot.ready(startGame); else startGame((hot && hot.data) || {});
