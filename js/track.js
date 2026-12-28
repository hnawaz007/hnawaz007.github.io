// Cookie-less page counter for Lakeside. Sends view / download / play / link events
// to the lakeside-stats Worker. No cookies, no IPs, respects Do Not Track.
(function () {
  var ENDPOINT = "https://lakeside-stats.hnawaz007.workers.dev"; // e.g. https://lakeside-stats.<you>.workers.dev
  if (ENDPOINT.indexOf("REPLACE") === 0) return;            // inert until configured
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (/^(localhost|127\.)/.test(location.hostname)) return;   // don't count local previews

  function send(t, l) {
    try {
      var r = ""; try { r = document.referrer ? new URL(document.referrer).hostname : ""; } catch (e) {}
      var body = JSON.stringify({ t: t, l: l, r: r });
      if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT + "/e", new Blob([body], { type: "text/plain" }))))
        fetch(ENDPOINT + "/e", { method: "POST", body: body, keepalive: true, mode: "cors", headers: { "content-type": "text/plain" } });
    } catch (e) {}
  }

  send("view", "lakeside");

  var DOWNLOADS = { "win-btn": "win", "mac-arm-btn": "mac-arm", "mac-x64-btn": "mac-x64", "linux-btn": "linux" };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a"); if (!a) return;
    var id = a.id || "";
    if (DOWNLOADS[id]) return send("download", DOWNLOADS[id]);
    var h = a.href || "";
    if (/Lakeside\/releases/.test(h)) send("link", "releases");
    else if (/Lakeside\/issues/.test(h)) send("link", "issues");
    else if (/Lakeside\/blob\/main\/docs/.test(h)) send("link", "reference");
    else if (/github\.com\/hnawaz007\/Lakeside\/?$/.test(h)) send("link", "github");
    else if (/youtube\.com/.test(h)) send("link", "youtube");
  }, true);

  var v = document.querySelector("video"), played = false, done = false;
  if (v) {
    v.addEventListener("play", function () { if (!played) { played = true; send("play", "demo"); } });
    v.addEventListener("ended", function () { if (!done) { done = true; send("ended", "demo"); } });
  }
})();
