/* =========================================================
   kaimath.html：影片縮圖點擊後才載入 YouTube 播放器
   ========================================================= */
(function () {
  "use strict";

  var frames = document.querySelectorAll(".km-video-frame[data-video-id]");
  if (!frames.length) return;

  Array.prototype.forEach.call(frames, function (frame) {
    frame.addEventListener("click", function (event) {
      // 保留 Ctrl／⌘／Shift 點擊與中鍵「另開分頁」的原本行為
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      var id = frame.getAttribute("data-video-id");
      if (!id) return;

      event.preventDefault();

      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(id) +
        "?autoplay=1&rel=0&modestbranding=1";
      iframe.title = frame.getAttribute("data-video-title") || "YouTube 影片";
      iframe.loading = "lazy";
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;

      frame.classList.add("is-playing");
      frame.removeAttribute("href");
      frame.removeAttribute("target");
      frame.removeAttribute("rel");
      frame.removeAttribute("aria-label");
      frame.replaceChildren(iframe);
    });
  });
})();
