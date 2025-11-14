'use strict';

document.addEventListener('DOMContentLoaded', function () {
  var postsContainer = document.getElementById('posts');
  var searchInput = document.getElementById('searchInput');
  var categorySelect = document.getElementById('categorySelect');
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');
  var yearSpan = document.getElementById('year');
  var contactForm = document.getElementById('contactForm');
  var contactStatus = document.getElementById('contactStatus');

  /* Safe guard: if required nodes are missing, script will still run without throwing */
  if (yearSpan) {
    yearSpan.textContent = (new Date()).getFullYear().toString();
  }

  var samplePosts = [
    {
      id: 1,
      title: 'Hidden Seafood Lanes of Kudla',
      excerpt: 'A guide to where locals eat fresh catch — small shacks & family-run places.',
      category: 'food',
      author: 'Ramesh',
      date: '2025-05-12',
      image: 'https://placehold.co/600x300?text=Seafood',
      tags: ['seafood', 'local', 'food']
    },
    {
      id: 2,
      title: 'Heritage Walk: Old Town Murals',
      excerpt: 'Discover the stories behind the chapel murals and colonial architecture.',
      category: 'heritage',
      author: 'Shweta',
      date: '2025-04-07',
      image: 'https://placehold.co/600x300?text=Heritage',
      tags: ['heritage', 'walk']
    },
    {
      id: 3,
      title: 'Sunrise at Panambur',
      excerpt: 'Best spots for morning photos, local snacks and a short boating route.',
      category: 'beaches',
      author: 'Anju',
      date: '2025-06-01',
      image: 'https://placehold.co/600x300?text=Sunrise',
      tags: ['beach', 'sunrise']
    },
    {
      id: 4,
      title: 'Kayaking & Coastal Trails',
      excerpt: 'A beginner-friendly coastal route with safe rental details.',
      category: 'adventure',
      author: 'Ramesh',
      date: '2025-03-15',
      image: 'https://placehold.co/600x300?text=Kayak',
      tags: ['adventure', 'water']
    }
  ];

  function createText(tag, text) {
    var el = document.createElement(tag);
    el.textContent = text || '';
    return el;
  }

  function renderPosts(posts) {
    if (!postsContainer) {
      return;
    }
    postsContainer.innerHTML = '';
    if (!posts || posts.length === 0) {
      var emptyP = createText('p', 'No posts found.');
      emptyP.style.padding = '1rem';
      postsContainer.appendChild(emptyP);
      return;
    }
    var i, post;
    for (i = 0; i < posts.length; i += 1) {
      post = posts[i];
      var article = document.createElement('article');
      article.className = 'post';

      var img = document.createElement('img');
      img.src = post.image || '';
      img.alt = post.title || 'post image';

      var body = document.createElement('div');
      body.className = 'card-body';

      var meta = createText('div', (post.date || '') + ' • ' + (post.author || '') + ' • ' + (post.category || ''));
      meta.className = 'meta';

      var h3 = createText('h3', post.title || '');
      var excerpt = createText('p', post.excerpt || '');

      var bottomRow = document.createElement('div');
      bottomRow.style.marginTop = '0.6rem';
      bottomRow.style.display = 'flex';
      bottomRow.style.justifyContent = 'space-between';
      bottomRow.style.alignItems = 'center';

      var tagsDiv = createText('div', Array.isArray(post.tags) ? post.tags.join(' ') .replace(/(\S+)/g, '#$1') : '');
      tagsDiv.style.fontSize = '0.9rem';
      tagsDiv.style.color = '#6b7280';

      var readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'btn small';
      readBtn.textContent = 'Read';
      readBtn.setAttribute('data-id', post.id ? String(post.id) : '');

      // click handler dispatches a safe, no-throw custom event
      (function (pid, title) {
        readBtn.addEventListener('click', function () {
          try {
            var ev = new CustomEvent('nm-open-post', { detail: { postId: pid, title: title } });
            window.dispatchEvent(ev);
          } catch (e) {
            /* swallow: CustomEvent may not be supported in very old browsers */
          }
        });
      }(post.id, post.title));

      bottomRow.appendChild(tagsDiv);
      bottomRow.appendChild(readBtn);

      body.appendChild(meta);
      body.appendChild(h3);
      body.appendChild(excerpt);
      body.appendChild(bottomRow);

      article.appendChild(img);
      article.appendChild(body);

      postsContainer.appendChild(article);
    }
  }

  function applyFilters() {
    var q = '';
    var cat = '';
    if (searchInput && typeof searchInput.value === 'string') {
      q = searchInput.value.trim().toLowerCase();
    }
    if (categorySelect && typeof categorySelect.value === 'string') {
      cat = categorySelect.value;
    }
    var filtered = [];
    var j, p, combined, inCat, inQuery;
    for (j = 0; j < samplePosts.length; j += 1) {
      p = samplePosts[j];
      inCat = !cat || p.category === cat;
      combined = (p.title + ' ' + p.excerpt + ' ' + (p.tags || []).join(' ')).toLowerCase();
      inQuery = !q || combined.indexOf(q) !== -1;
      if (inCat && inQuery) {
        filtered.push(p);
      }
    }
    renderPosts(filtered);
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(function () {
        fn.apply(null, args);
        timer = null;
      }, wait);
    };
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce(applyFilters, 200));
  }
  if (categorySelect) {
    categorySelect.addEventListener('change', applyFilters);
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      if (mainNav.classList) {
        mainNav.classList.toggle('open');
      } else {
        /* fallback */
        var has = mainNav.getAttribute('data-open') === 'true';
        mainNav.setAttribute('data-open', has ? 'false' : 'true');
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
      var nameInput = contactForm.elements ? contactForm.elements['name'] : null;
      var emailInput = contactForm.elements ? contactForm.elements['email'] : null;
      if (!nameInput || !emailInput) {
        if (contactStatus) {
          contactStatus.style.color = '#b91c1c';
          contactStatus.textContent = 'Form fields missing.';
        }
        return;
      }
      var name = (nameInput.value || '').trim();
      var email = (emailInput.value || '').trim();
      if (!name || !email) {
        if (contactStatus) {
          contactStatus.style.color = '#b91c1c';
          contactStatus.textContent = 'Please provide name and email.';
        }
        return;
      }
      if (contactStatus) {
        contactStatus.style.color = '#065f46';
        contactStatus.textContent = 'Thanks ' + name + '! Message received (demo).';
      }
      contactForm.reset();
      if (nameInput) {
        nameInput.value = 'vidya';
      }
      if (emailInput) {
        emailInput.value = 'vidyakulal2007@gmail.com';
      }
    });
  }

  /* initial render */
  renderPosts(samplePosts);
});