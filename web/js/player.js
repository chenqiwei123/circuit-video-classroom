// 播放器控制器：绑定 Canvas 渲染器、旁白音频、控制条、网址检索与课程列表。
(function () {
  const canvas = document.getElementById('stage');
  const rendererBox = document.getElementById('renderer');
  const videoBox = document.getElementById('video-box');
  const video = document.getElementById('lesson-video');
  const playBtn = document.getElementById('play-btn');
  const replayBtn = document.getElementById('replay-btn');
  const progress = document.getElementById('progress');
  const timeLabel = document.getElementById('time-label');
  const chapterBar = document.getElementById('chapter-bar');
  const urlInput = document.getElementById('url-input');
  const urlGo = document.getElementById('url-go');
  const statusBox = document.getElementById('status');
  const lessonTitle = document.getElementById('lesson-title');
  const lessonSummary = document.getElementById('lesson-summary');
  const lessonList = document.getElementById('lesson-list');

  let renderer = null;
  let currentLesson = null;
  let raf = null;
  let playing = false;
  let elapsed = 0;
  let lastTs = 0;
  let audioPool = [];      // 每段旁白 <audio>
  let activeAudio = null; // 当前正在播的旁白
  let activeIndex = -1;

  function fmt(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function setStatus(msg, kind) {
    statusBox.textContent = msg;
    statusBox.className = 'status ' + (kind || '');
  }

  // 预加载课程旁白音频；无音频字段的课程跳过。
  function buildAudioPool(lesson) {
    audioPool.forEach((a) => { a.pause(); a.src = ''; });
    audioPool = [];
    activeAudio = null;
    activeIndex = -1;
    lesson.segments.forEach((seg) => {
      if (!seg.audio) { audioPool.push(null); return; }
      const el = new Audio(seg.audio);
      el.preload = 'auto';
      el.addEventListener('error', () => { /* 音频缺失时静默降级为纯画面 */ });
      audioPool.push(el);
    });
  }

  // 根据当前时间定位章节，同步对应旁白。
  function syncAudio() {
    if (!renderer) return;
    const seg = renderer.segAt(elapsed);
    const i = seg.index;
    const el = audioPool[i];
    if (!el) return;

    if (i !== activeIndex) {
      // 切换章节：停掉旧旁白，播新章节旁白并对齐到段内偏移。
      if (activeAudio) activeAudio.pause();
      activeIndex = i;
      activeAudio = el;
      const local = Math.max(0, elapsed - renderer.segStart[i]);
      el.currentTime = Math.min(local, el.duration || local);
      if (playing) el.play().catch(() => {});
    } else if (playing && el.paused) {
      el.play().catch(() => {});
    }
  }

  function pauseAllAudio() {
    audioPool.forEach((a) => a && a.pause());
  }

  function buildChapters(lesson) {
    chapterBar.innerHTML = '';
    lesson.segments.forEach((seg, i) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = seg.title;
      b.addEventListener('click', () => {
        if (!renderer) return;
        elapsed = renderer.segStart[i] + 0.05;
        syncAudio();
        if (!playing) {
          playing = true;
          lastTs = performance.now();
          playBtn.querySelector('.icon').textContent = '⏸';
          loop();
        }
      });
      chapterBar.appendChild(b);
    });
  }

  function loadLesson(lesson) {
    currentLesson = lesson;
    videoBox.style.display = 'none';
    rendererBox.style.display = 'block';
    lessonTitle.textContent = lesson.title;
    lessonSummary.textContent = lesson.summary;
    renderer = window.createLessonRenderer(lesson, canvas);
    buildAudioPool(lesson);
    buildChapters(lesson);
    progress.max = renderer.totalSec;
    elapsed = 0;
    playing = false;
    lastTs = 0;
    renderer.render(0);
    progress.value = 0;
    timeLabel.textContent = `${fmt(0)} / ${fmt(renderer.totalSec)}`;
    playBtn.querySelector('.icon').textContent = '▶';
    setStatus('点击 ▶ 播放动画与旁白（浏览器需先点一下才允许出声）', 'warn');
  }

  function loadVideo(lesson) {
    currentLesson = lesson;
    pauseAllAudio();
    rendererBox.style.display = 'none';
    videoBox.style.display = 'block';
    lessonTitle.textContent = lesson.title;
    lessonSummary.textContent = lesson.summary;
    video.src = lesson.video;
    buildChapters(lesson);
    video.play().catch(() => {});
    setStatus('正在播放导出的 MP4 成片', 'ok');
  }

  function loop() {
    if (!renderer) return;
    const now = performance.now();
    if (playing) {
      if (!lastTs) lastTs = now;
      elapsed += (now - lastTs) / 1000;
      lastTs = now;
      if (elapsed >= renderer.totalSec) {
        elapsed = renderer.totalSec;
        playing = false;
      }
    }
    renderer.render(elapsed);
    syncAudio();
    progress.value = elapsed;
    timeLabel.textContent = `${fmt(elapsed)} / ${fmt(renderer.totalSec)}`;
    if (playing) raf = requestAnimationFrame(loop);
  }

  playBtn.addEventListener('click', () => {
    if (!renderer) return;
    if (playing) {
      playing = false;
      cancelAnimationFrame(raf);
      pauseAllAudio();
      playBtn.querySelector('.icon').textContent = '▶';
    } else {
      playing = true;
      lastTs = performance.now();
      syncAudio();
      playBtn.querySelector('.icon').textContent = '⏸';
      loop();
    }
  });

  replayBtn.addEventListener('click', () => {
    if (!renderer) return;
    elapsed = 0;
    playing = true;
    lastTs = performance.now();
    syncAudio();
    playBtn.querySelector('.icon').textContent = '⏸';
    loop();
  });

  progress.addEventListener('input', () => {
    if (!renderer) return;
    elapsed = Number(progress.value);
    renderer.render(elapsed);
    syncAudio();
  });

  function resolveQuery() {
    const q = urlInput.value.trim();
    if (!q) { setStatus('先粘贴一个教学网址，或从下方课程列表选择', 'warn'); return; }
    const lesson = window.findLesson(q);
    if (lesson) { loadLesson(lesson); }
    else {
      setStatus('这个网址还没有内置动画。当前静态站仅收录已生成的课程；接入后端/AI 后可自动为新网址生成。', 'warn');
    }
  }

  urlGo.addEventListener('click', resolveQuery);
  urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') resolveQuery(); });

  function renderList() {
    lessonList.innerHTML = '';
    window.LESSON_LIBRARY.forEach((lesson) => {
      const card = document.createElement('button');
      card.className = 'lesson-card';
      card.innerHTML = `<div class="lc-title">${lesson.title}</div><div class="lc-meta">${lesson.grade}</div><div class="lc-url">${lesson.sourceUrl}</div>`;
      card.addEventListener('click', () => loadLesson(lesson));
      lessonList.appendChild(card);
    });
  }

  // 视频控制条同步（MP4 模式）
  video.addEventListener('play', () => { playBtn.querySelector('.icon').textContent = '⏸'; });
  video.addEventListener('pause', () => { playBtn.querySelector('.icon').textContent = '▶'; });
  playBtn.addEventListener('click', () => { if (videoBox.style.display === 'block') { video.paused ? video.play() : video.pause(); } });

  // 页面隐藏时暂停旁白，避免后台继续出声。
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseAllAudio();
  });

  // 初始化：默认加载第一课的网页动画
  window.__player = { get elapsed() { return elapsed; }, get renderer() { return renderer; }, get playing() { return playing; }, get audioPool() { return audioPool; } };
  renderList();
  if (window.LESSON_LIBRARY.length) loadLesson(window.LESSON_LIBRARY[0]);
})();
