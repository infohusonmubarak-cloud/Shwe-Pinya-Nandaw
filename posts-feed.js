// Latest Posts for the homepage. Loaded by index.html.
(function () {
  var section = document.getElementById('postsFeedSection');
  var grid = document.getElementById('postsFeed');
  if (!section || !grid) return;

  var css =
    '.pf-slider{position:relative;overflow:hidden;background:#0B2545;height:200px;}' +
    '.pf-slide{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s ease;}' +
    '.pf-slide.on{opacity:1;}' +
    '.pf-dots{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:6px;z-index:2;}' +
    '.pf-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.55);cursor:pointer;}' +
    '.pf-dot.on{background:#fff;}' +
    '.pf-card{background:#fff;border:1px solid #E6E0D2;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px rgba(11,37,69,.08);}' +
    '.pf-body{padding:22px;}' +
    '.pf-date{font-size:12px;color:#C8A951;font-weight:700;text-transform:uppercase;letter-spacing:.5px;}' +
    '.pf-title{font-family:"Playfair Display",serif;font-size:20px;color:#0B2545;margin:8px 0;}' +
    '.pf-text{font-size:14px;color:#5b6472;white-space:pre-wrap;}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fit,minmax(280px,1fr))';
  grid.style.gap = '24px';

  var status = document.createElement('p');
  status.style.cssText = 'text-align:center;font-size:14px;color:#5b6472;margin:0 0 20px;';
  section.insertBefore(status, grid);

  function setStatus(text, isError) {
    status.textContent = text;
    status.style.color = isError ? '#C0392B' : '#5b6472';
  }
  function esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function photosOf(p) {
    if (p.images && p.images.length) return p.images;
    if (p.image_path) return [p.image_path];
    return [];
  }
  function sliderHtml(urls) {
    if (!urls.length) return '';
    if (urls.length === 1) {
      return '<div class="pf-slider"><img class="pf-slide on" src="' + esc(urls[0]) + '" alt=""></div>';
    }
    var slides = urls.map(function (u, i) {
      return '<img class="pf-slide' + (i === 0 ? ' on' : '') + '" src="' + esc(u) + '" alt="">';
    }).join('');
    var dots = urls.map(function (u, i) {
      return '<span class="pf-dot' + (i === 0 ? ' on' : '') + '" data-i="' + i + '"></span>';
    }).join('');
    return '<div class="pf-slider">' + slides + '<div class="pf-dots">' + dots + '</div></div>';
  }

  function go(s, n) {
    var slides = s.querySelectorAll('.pf-slide');
    var dots = s.querySelectorAll('.pf-dot');
    if (slides.length < 2) return;
    var cur = parseInt(s.getAttribute('data-cur') || '0', 10);
    n = (n + slides.length) % slides.length;
    slides[cur].classList.remove('on');
    slides[n].classList.add('on');
    if (dots[cur]) dots[cur].classList.remove('on');
    if (dots[n]) dots[n].classList.add('on');
    s.setAttribute('data-cur', String(n));
  }
  setInterval(function () {
    document.querySelectorAll('#postsFeed .pf-slider').forEach(function (s) {
      var cur = parseInt(s.getAttribute('data-cur') || '0', 10);
      go(s, cur + 1);
    });
  }, 3500);
  grid.addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.pf-dot') : null;
    if (d) go(d.closest('.pf-slider'), parseInt(d.getAttribute('data-i'), 10));
  });

  function load() {
    if (typeof db === 'undefined' || !db) {
      setStatus('Posts are not connected yet (supabase-config.js not loaded).', true);
      return;
    }
    setStatus('Loading posts…');
    db.from('posts')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(function (res) {
        if (res.error) {
          setStatus('Could not load posts: ' + res.error.message, true);
          return;
        }
        section.style.display = '';
        if (!res.data.length) {
          setStatus('No posts yet.');
          return;
        }
        grid.innerHTML = res.data.map(function (p) {
          var body = p.body || '';
          var short = body.length > 260 ? body.slice(0, 260) + '…' : body;
          var d = new Date(p.created_at).toLocaleDateString();
          return '<div class="pf-card">' + sliderHtml(photosOf(p)) +
            '<div class="pf-body">' +
            '<div class="pf-date">' + esc(d) + '</div>' +
            '<h3 class="pf-title">' + esc(p.title) + '</h3>' +
            '<p class="pf-text">' + esc(short) + '</p>' +
            '<a href="blog.html?id=' + esc(p.id) + '" style="display:inline-block;margin-top:10px;font-size:13px;font-weight:700;color:#0B2545;text-decoration:underline">Read full post →</a>' +
            '</div></div>';
        }).join('');
        status.remove();
      })
      .catch(function (err) {
        setStatus('Could not load posts: ' + ((err && err.message) || err), true);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
