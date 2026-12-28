(() => {
  const scenes = [
    { name: 'Living room', input: 'living-room-input.png', scene: 'living-room-scene.png', thumb: 'living-room-thumb.jpg' },
    { name: 'Workspace', input: 'desk-input.png', scene: 'desk-scene.png', thumb: 'desk-thumb.jpg' },
    { name: 'Dining room', input: 'dining-room-input.jpg', scene: 'dining-room-scene.png', thumb: 'dining-room-thumb.jpg' },
    { name: 'Billiard room', input: 'billiards-input.jpg', scene: 'billiards-scene.jpg', thumb: 'billiards-thumb.jpg' },
    { name: 'Hair salon', input: 'salon-input.jpg', scene: 'salon-scene.jpg', thumb: 'salon-thumb.jpg' },
    { name: 'Bedroom with a desk', input: 'bedroom-input.png', scene: 'bedroom-scene.png', thumb: 'bedroom-thumb.jpg' },
    { name: 'Living room with a curved sofa', input: 'green-sofa-input.png', scene: 'green-sofa-scene.png', thumb: 'green-sofa-thumb.jpg' },
    { name: 'Dining room with a round table', input: 'round-table-input.jpg', scene: 'round-table-scene.png', thumb: 'round-table-thumb.jpg' },
    { name: 'Office viewed from above', input: 'office-input.png', scene: 'office-scene.png', thumb: 'office-thumb.jpg' },
    { name: 'Bedroom with a colorful rug', input: 'bright-bedroom-input.jpg', scene: 'bright-bedroom-scene.png', thumb: 'bright-bedroom-thumb.jpg' },
    { name: 'Sunlit lounge', input: 'lounge-input.jpg', scene: 'lounge-scene.png', thumb: 'lounge-thumb.jpg' },
    { name: 'Dining room with a chandelier', input: 'chandelier-input.jpg', scene: 'chandelier-scene.png', thumb: 'chandelier-thumb.jpg' },
    { name: 'Living room with built-in shelves', input: 'bookshelves-input.jpg', scene: 'bookshelves-scene.png', thumb: 'bookshelves-thumb.jpg' },
    { name: 'Dining room with a portrait', input: 'dark-dining-input.jpg', scene: 'dark-dining-scene.png', thumb: 'dark-dining-thumb.jpg' },
    { name: 'Living room with a blue wall', input: 'blue-room-input.jpg', scene: 'blue-room-scene.png', thumb: 'blue-room-thumb.jpg' }
  ];
  let active = 0;
  const $ = selector => document.querySelector(selector);
  const nav = $('.section-nav');
  const menuToggle = $('#menu-toggle');
  const links = [...nav.querySelectorAll('#section-links a')];
  const sections = links.map(link => $(link.hash));
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open);
  }
  menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) || e.target.closest('a')) setMenu(false);
  });
  nav.addEventListener('focusout', e => {
    if (!nav.contains(e.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  let currentLink = links[0];
  function updateSection() {
    const threshold = nav.offsetHeight + Math.max(70, innerHeight * .15);
    let index = sections.length - 1;
    while (index > 0 && sections[index].getBoundingClientRect().top > threshold) index--;
    if (currentLink === links[index]) return;
    currentLink?.removeAttribute('aria-current');
    currentLink = links[index];
    currentLink.setAttribute('aria-current', 'location');
    $('#current-section').textContent = currentLink.textContent;
  }
  window.addEventListener('scroll', updateSection, {passive:true});
  window.addEventListener('resize', updateSection);
  window.addEventListener('pageshow', updateSection);
  updateSection();
  const strip = $('.thumbnails');
  const folder = 'assets/scenes/';
  const thumbs = scenes.map(({name, thumb}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name);
    button.title = name;
    const image = new Image();
    image.alt = '';
    image.src = folder + thumb;
    button.append(image);
    button.addEventListener('click', () => show(index));
    strip.append(button);
    return button;
  });
  function revealThumbnail() {
    const button = thumbs[active];
    const left = button.offsetLeft - 5;
    const right = button.offsetLeft + button.offsetWidth + 5;
    if (left < strip.scrollLeft) strip.scrollLeft = left;
    if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth;
  }

  let selection = 0;
  async function show(index) {
    const request = ++selection;
    active = (index + scenes.length) % scenes.length;
    const {name, input, scene} = scenes[active];
    thumbs.forEach((button, i) => button.setAttribute('aria-pressed', i === active));
    revealThumbnail();

    // Skip intermediate downloads when several selections arrive in one frame.
    await new Promise(requestAnimationFrame);
    if (request !== selection) return;

    // Keep the previous pair together until both full-resolution images are ready.
    const pair = [input, scene].map(file => {
      const image = new Image();
      image.src = folder + file;
      return image;
    });
    try {
      await Promise.all(pair.map(image => image.decode()));
    } catch {
      if (request === selection) {
        $('#current').textContent = 'Unable to load ' + name + '. Select the thumbnail to retry.';
        $('#current').classList.remove('sr-only');
      }
      return;
    }
    if (request !== selection) return;
    $('#input').src = pair[0].src;
    $('#input').alt = name + ' — original image';
    $('#scene').src = pair[1].src;
    $('#scene').alt = name + ' — generated 3D scene';
    $('.count').textContent = (active + 1) + ' / ' + scenes.length;
    $('#current').classList.add('sr-only');
    $('#current').textContent = name + ', ' + (active + 1) + ' of ' + scenes.length;
  }
  window.addEventListener('resize', revealThumbnail);
  $('.prev').addEventListener('click', () => show(active - 1));
  $('.next').addEventListener('click', () => show(active + 1));
  $('.gallery').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(active + (e.key === 'ArrowRight' ? 1 : -1));
    if (thumbs.includes(e.target)) thumbs[active].focus();
  });
  $('.controls').hidden = false;
  show(0);

  // Each crop records the source sheet width, then x, y, width and height in pixels.
  document.querySelectorAll('.room-panel').forEach(panel => {
    const [sheetWidth, x, y, width, height] = panel.dataset.crop.split(' ').map(Number);
    panel.style.setProperty('--sheet-width', 100 * sheetWidth / width + '%');
    panel.style.setProperty('--sheet-x', -100 * x / width + '%');
    panel.style.setProperty('--sheet-y', -100 * y / height + '%');
    panel.style.setProperty('--panel-ratio', width / height);
    panel.style.setProperty('--panel-width', width + 'px');
  });

  const viewer = $('dialog');
  const large = $('dialog img');
  const viewport = $('.viewport');
  const zoom = $('#magnify');
  zoom.addEventListener('click', e => {
    const box = zoom.getBoundingClientRect();
    const x = e.detail ? (e.clientX - box.left) / box.width : .5;
    const y = e.detail ? (e.clientY - box.top) / box.height : .5;
    const expand = zoom.getAttribute('aria-pressed') !== 'true';
    const originalWidth = parseFloat(zoom.style.getPropertyValue('--panel-width')) || large.naturalWidth;
    zoom.style.setProperty('--zoom-width', Math.max(originalWidth, box.width * 2) + 'px');
    zoom.setAttribute('aria-pressed', expand);
    if (expand) {
      viewport.scrollLeft = zoom.clientWidth * x - viewport.clientWidth / 2;
      viewport.scrollTop = zoom.clientHeight * y - viewport.clientHeight / 2;
    }
  });
  function enableZoom(button) {
    button.title = 'View full image';
    button.addEventListener('click', () => {
      const image = button.querySelector('img');
      const panel = button.classList.contains('room-panel');
      zoom.toggleAttribute('data-panel', panel);
      zoom.style.cssText = panel ? button.style.cssText : '';
      large.src = image.src;
      large.alt = image.alt;
      zoom.setAttribute('aria-pressed', 'false');
      viewer.showModal();
    });
  }
  document.querySelectorAll('button.zoom').forEach(enableZoom);
  viewer.addEventListener('click', e => {
    if (e.target === viewer) viewer.close();
  });

  function playVideo(video) {
    video.play().catch(error => {
      // Native controls remain available if autoplay is blocked.
      if (error.name !== 'AbortError') video.controls = true;
    });
  }

  const visibleVideos = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.intersectionRatio >= 0.15) {
        visibleVideos.add(video);
        if (!document.hidden) playVideo(video);
      } else {
        visibleVideos.delete(video);
        if (!document.fullscreenElement?.contains(video)) video.pause();
      }
    }
  }, { threshold: 0.15 });
  observer.observe($('.walkthrough video'));

  document.addEventListener('visibilitychange', () => {
    for (const video of visibleVideos) {
      if (document.hidden) video.pause();
      else playVideo(video);
    }
  });

  function taskPicker(video, chapters) {
    const label = document.createElement('label');
    label.className = 'task-picker';
    label.textContent = 'Jump to a task';
    const select = document.createElement('select');
    chapters.forEach(([start, name]) => {
      const minutes = Math.floor(start / 60);
      const seconds = String(Math.floor(start % 60)).padStart(2, '0');
      select.add(new Option(minutes + ':' + seconds + '  ' + name, start));
    });
    select.addEventListener('change', () => {
      video.currentTime = Number(select.value);
      if (visibleVideos.has(video)) playVideo(video);
      else video.scrollIntoView({ block: 'center' });
    });
    video.addEventListener('timeupdate', () => {
      if (video.seeking || document.activeElement === select) return;
      const index = chapters.findLastIndex(([start]) => start <= video.currentTime);
      if (index >= 0 && index !== select.selectedIndex) select.selectedIndex = index;
    });
    label.append(select);
    return label;
  }

  function addDemo(list, { title, src, caption, poster, wide, ratio, subtitles, input, alt, chapters }) {
    const figure = document.createElement('figure');
    if (wide) figure.className = 'wide';
    const label = document.createElement('figcaption');
    if (input) {
      figure.classList.add(chapters ? 'paired' : 'compact');
      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'zoom demo-input';
      const image = new Image();
      image.loading = 'lazy';
      image.src = input;
      image.alt = alt || title;
      const tag = document.createElement('span');
      tag.className = 'label';
      tag.textContent = 'Input Image';
      preview.append(image, tag);
      enableZoom(preview);
      if (chapters) label.append(preview);
      else figure.append(preview);
    }
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.preload = 'none';
    video.setAttribute('aria-label', title);
    if (ratio) video.style.setProperty('--ratio', ratio);
    if (poster) video.poster = poster;
    video.src = src;
    if (subtitles) {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = 'en';
      track.src = subtitles;
      video.append(track);
    }
    if (chapters) {
      label.append(taskPicker(video, chapters));
    } else {
      const heading = document.createElement('h3');
      heading.textContent = title;
      label.append(heading);
      if (caption) label.append(caption);
    }
    if (chapters) figure.append(label, video);
    else figure.append(video, label);
    list.append(figure);
    observer.observe(video);
  }

  const demos = window.sceneDemos || [];
  $('#empty').hidden = demos.length > 0;
  demos.forEach(demo => addDemo($('#demo-list'), demo));
  $('#long-horizon').hidden = !window.longHorizonDemo;
  if (window.longHorizonDemo) addDemo($('#long-horizon-list'), window.longHorizonDemo);

  const shots = window.snookerShots;
  const shotVideo = $('#shot-video');
  const shotPlayer = $('.shot-player');
  const toggle = $('#shot-toggle');
  const timeline = $('#shot-time');
  const speed = $('#shot-speed');
  const fullscreen = $('#shot-fullscreen');
  const elapsed = $('#elapsed');

  function toggleShot() {
    if (shotVideo.paused) playVideo(shotVideo);
    else shotVideo.pause();
  }
  function updateToggle() {
    toggle.classList.toggle('playing', !shotVideo.paused);
    toggle.setAttribute('aria-label', shotVideo.paused ? 'Play' : 'Pause');
  }
  toggle.addEventListener('click', toggleShot);
  shotVideo.addEventListener('click', toggleShot);
  shotVideo.addEventListener('play', updateToggle);
  shotVideo.addEventListener('pause', updateToggle);

  function updateTime() {
    if (!Number.isFinite(shotVideo.duration)) return;
    timeline.max = shotVideo.duration;
    timeline.value = shotVideo.currentTime;
    elapsed.textContent = shotVideo.currentTime.toFixed(1) + ' / ' + shotVideo.duration.toFixed(1) + ' s';
  }
  shotVideo.addEventListener('loadedmetadata', updateTime);
  shotVideo.addEventListener('timeupdate', updateTime);
  timeline.addEventListener('input', () => {
    shotVideo.currentTime = timeline.valueAsNumber;
  });
  speed.addEventListener('change', () => {
    shotVideo.defaultPlaybackRate = Number(speed.value);
    shotVideo.playbackRate = Number(speed.value);
  });
  fullscreen.hidden = !document.fullscreenEnabled && !shotVideo.webkitEnterFullscreen;
  fullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.fullscreenEnabled) shotPlayer.requestFullscreen();
    else shotVideo.webkitEnterFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.title = document.fullscreenElement === shotPlayer ? 'Exit full screen' : 'Full screen';
    fullscreen.setAttribute('aria-label', fullscreen.title);
  });

  const stacked = window.matchMedia('(max-width: 700px)');
  function loadComparison(video, base, time = 0) {
    const source = base + (stacked.matches ? '-stacked' : '');
    video.poster = source + '.jpg';
    video.src = source + '.mp4';
    if (time) video.currentTime = time;
    if (visibleVideos.has(video) && !document.hidden) playVideo(video);
  }

  document.querySelectorAll('.filter-pair video').forEach(video => {
    loadComparison(video, video.dataset.source);
    observer.observe(video);
    stacked.addEventListener('change', () => loadComparison(video, video.dataset.source, video.currentTime));
  });

  const pagination = $('.shot-pagination');
  let currentShot = 0;
  const pages = shots.map((shot, index) => {
    const page = document.createElement('button');
    page.type = 'button';
    page.textContent = index + 1;
    page.setAttribute('aria-label', 'Shot ' + (index + 1) + ': ' + shot.title);
    page.addEventListener('click', () => showShot(index));
    $('.shot-pages').append(page);
    return page;
  });

  function showShot(index, time = 0) {
    currentShot = (index + shots.length) % shots.length;
    const shot = shots[currentShot];
    $('#shot-title').textContent = shot.title;
    $('#shot-caption').textContent = shot.caption;
    shotVideo.setAttribute('aria-label', 'Match footage and robot simulation of ' + shot.title.toLowerCase());
    pages.forEach((page, i) => {
      if (i === currentShot) page.setAttribute('aria-current', 'page');
      else page.removeAttribute('aria-current');
    });
    timeline.value = 0;
    elapsed.textContent = '';
    loadComparison(shotVideo, 'demos/snooker/' + shot.file, time);
  }

  pagination.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => showShot(currentShot + Number(button.dataset.step)));
  });
  pagination.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showShot(currentShot + (event.key === 'ArrowLeft' ? -1 : 1));
    pages[currentShot].focus({ preventScroll: true });
  });
  stacked.addEventListener('change', () => showShot(currentShot, shotVideo.currentTime));
  showShot(0);
  observer.observe(shotVideo);
})();
