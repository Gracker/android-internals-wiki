/* page-toc.js — Single-chapter Table of Contents (Docked + Drawer)
 * - Skips print.html, 404.html, and short pages (< 3 H2/H3 headings).
 * - Never uses selector-by-id (#id); holds direct DOM references to headings.
 * - Safe text + <code> cloning (no innerHTML) to prevent nested <a> or XSS.
 * - Drift-resistant rAF ScrollSpy using live getBoundingClientRect().
 */
(function () {
  'use strict';

  // Bail out on the very first line for print.html (20MB print edition) and 404.html
  if (
    document.querySelector('meta[name="robots"][content="noindex"]') ||
    /\/(?:print|404)\.html$/i.test(window.location.pathname)
  ) {
    return;
  }

  var DOCK_MIN_WIDTH = 1040;
  var MIN_HEADINGS = 3;
  var STORAGE_KEY = 'aiw-pagetoc-collapsed';
  var SCROLL_SETTLE_MS = 150;
  // Chromium smooth scroll across long chapters (~20k-70k px) takes ~1.5-1.6s before scrollend.
  var SCROLL_MAX_LOCK_MS = 2000;
  var SUPPORTS_SCROLLEND = 'onscrollend' in window;

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function readCollapsedPref() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function writeCollapsedPref(collapsed) {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
    } catch (e) {
      // ignore storage restrictions
    }
  }

  function getDirectMain(contentEl) {
    var children = contentEl.children;
    for (var i = 0; i < children.length; i++) {
      if (children[i].tagName === 'MAIN') return children[i];
    }
    return null;
  }

  function appendSafeNodes(target, source) {
    var nodes = source.childNodes;
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.nodeType === 3) {
        target.appendChild(document.createTextNode(node.nodeValue || ''));
      } else if (node.nodeType === 1) {
        if (node.tagName === 'CODE') {
          var code = document.createElement('code');
          code.textContent = node.textContent || '';
          target.appendChild(code);
        } else {
          appendSafeNodes(target, node);
        }
      }
    }
  }

  function getMenuBarHeight() {
    var menuBar = document.getElementById('menu-bar');
    if (menuBar) {
      var h = menuBar.getBoundingClientRect().height;
      if (h > 0) return h;
    }
    var raw = window.getComputedStyle(document.documentElement).getPropertyValue('--menu-bar-height');
    var parsed = parseFloat(raw);
    return isFinite(parsed) && parsed > 0 ? parsed : 50;
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function keepLinkInView(scrollBox, link) {
    if (!scrollBox || !link) return;
    if (scrollBox.scrollHeight <= scrollBox.clientHeight) return;
    var boxRect = scrollBox.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    var buffer = 32;
    if (linkRect.top < boxRect.top + buffer) {
      scrollBox.scrollTop -= (boxRect.top + buffer - linkRect.top);
    } else if (linkRect.bottom > boxRect.bottom - buffer) {
      scrollBox.scrollTop += (linkRect.bottom - (boxRect.bottom - buffer));
    }
  }

  function init() {
    // Idempotent mount guard
    if (
      document.documentElement.dataset.prchTocInit === '1' ||
      document.getElementById('prch-toc') ||
      document.getElementById('prch-toc-toggle')
    ) {
      return;
    }

    var content = document.getElementById('content');
    var pageWrapper = document.getElementById('page-wrapper');
    if (!content || !pageWrapper) return;

    var main = getDirectMain(content);
    if (!main) return;

    // Extract H2 + H3 headings with id
    var rawHeadings = main.querySelectorAll('h2[id], h3[id]');
    var items = [];
    var seenH2 = false;

    for (var i = 0; i < rawHeadings.length; i++) {
      var heading = rawHeadings[i];
      var headerAnchor = heading.querySelector('a.header');
      var source = headerAnchor || heading;
      var plainText = (source.textContent || '').replace(/\s+/g, ' ').trim();
      if (!plainText) continue;

      var level;
      if (heading.tagName === 'H2') {
        seenH2 = true;
        level = 2;
      } else {
        // Orphan H3 before the first H2 renders as top-level
        level = seenH2 ? 3 : 2;
      }

      var rawHref = headerAnchor ? headerAnchor.getAttribute('href') : null;
      var href = (rawHref && rawHref.charAt(0) === '#')
        ? rawHref
        : '#' + encodeURIComponent(heading.id);

      items.push({
        el: heading,
        source: source,
        href: href,
        level: level,
        text: plainText,
        asideLink: null,
        dialogLink: null
      });
    }

    if (items.length < MIN_HEADINGS) {
      return;
    }

    document.documentElement.dataset.prchTocInit = '1';

    var desktopCollapsed = readCollapsedPref();
    var isWide = false;
    var isDocked = false;
    var activeIndex = -1;
    var spyLocked = false;
    var spySettleTimer = 0;
    var spyMaxTimer = 0;
    var spyRaf = 0;
    var layoutRaf = 0;
    var restoreFocusOnClose = true;

    // ---- Build toggle button in #menu-bar .right-buttons ----
    var toggleBtn = null;
    var rightButtons = document.querySelector('#menu-bar .right-buttons');
    if (rightButtons) {
      toggleBtn = document.createElement('button');
      toggleBtn.id = 'prch-toc-toggle';
      toggleBtn.type = 'button';
      toggleBtn.className = 'icon-button';
      toggleBtn.setAttribute('aria-controls', 'prch-toc');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', '本页目录');
      toggleBtn.title = '本页目录';

      var icon = document.createElement('i');
      icon.className = 'fa fa-list-ul';
      icon.setAttribute('aria-hidden', 'true');
      toggleBtn.appendChild(icon);
      rightButtons.appendChild(toggleBtn);
    }

    // ---- Build desktop docked <aside id="prch-toc"> inside #content ----
    var aside = document.createElement('aside');
    aside.id = 'prch-toc';
    aside.className = 'prch-toc';
    aside.setAttribute('aria-label', '本页目录');

    var asideHeader = document.createElement('div');
    asideHeader.className = 'prch-toc-header';
    asideHeader.textContent = '本页目录';
    aside.appendChild(asideHeader);

    var asideScroll = document.createElement('div');
    asideScroll.className = 'prch-toc-scroll';
    var asideList = buildList('aside');
    asideScroll.appendChild(asideList);
    aside.appendChild(asideScroll);
    content.appendChild(aside);

    // ---- Build narrow/medium screen <dialog id="prch-toc-dialog"> ----
    var dialog = document.createElement('dialog');
    dialog.id = 'prch-toc-dialog';
    dialog.className = 'prch-toc-dialog';
    dialog.setAttribute('aria-label', '本页目录');

    var dialogHeader = document.createElement('div');
    dialogHeader.className = 'prch-toc-dialog-header';

    var dialogTitle = document.createElement('span');
    dialogTitle.className = 'prch-toc-dialog-title';
    dialogTitle.textContent = '本页目录';
    dialogHeader.appendChild(dialogTitle);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'prch-toc-close icon-button';
    closeBtn.setAttribute('aria-label', '关闭本页目录');
    closeBtn.title = '关闭本页目录';
    var closeIcon = document.createElement('i');
    closeIcon.className = 'fa fa-times';
    closeIcon.setAttribute('aria-hidden', 'true');
    closeBtn.appendChild(closeIcon);
    dialogHeader.appendChild(closeBtn);
    dialog.appendChild(dialogHeader);

    var dialogScroll = document.createElement('div');
    dialogScroll.className = 'prch-toc-scroll';
    var dialogList = buildList('dialog');
    dialogScroll.appendChild(dialogList);
    dialog.appendChild(dialogScroll);
    document.body.appendChild(dialog);

    function buildList(target) {
      var list = document.createElement('ul');
      list.className = 'prch-toc-list';

      for (var j = 0; j < items.length; j++) {
        var item = items[j];
        var li = document.createElement('li');
        li.className = 'prch-toc-item ' + (item.level === 3 ? 'prch-toc-l3' : 'prch-toc-l2');

        var link = document.createElement('a');
        link.className = 'prch-toc-link';
        link.setAttribute('href', item.href);
        link.title = item.text;

        var textSpan = document.createElement('span');
        textSpan.className = 'prch-toc-text';
        appendSafeNodes(textSpan, item.source);
        link.appendChild(textSpan);

        (function (index, sourceTarget) {
          link.addEventListener('click', function (e) {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              return;
            }
            e.preventDefault();
            navigateToIndex(index, sourceTarget === 'dialog');
          });
        })(j, target);

        if (target === 'aside') {
          item.asideLink = link;
        } else {
          item.dialogLink = link;
        }

        li.appendChild(link);
        list.appendChild(li);
      }

      return list;
    }

    function updateToggleButtonState() {
      if (!toggleBtn) return;
      if (isWide) {
        toggleBtn.setAttribute('aria-controls', 'prch-toc');
        toggleBtn.setAttribute('aria-expanded', isDocked ? 'true' : 'false');
        var label = isDocked ? '收起本页目录' : '展开本页目录';
        toggleBtn.title = label;
        toggleBtn.setAttribute('aria-label', label);
      } else {
        toggleBtn.setAttribute('aria-controls', 'prch-toc-dialog');
        toggleBtn.setAttribute('aria-expanded', dialog.open ? 'true' : 'false');
        var drawerLabel = dialog.open ? '关闭本页目录' : '打开本页目录';
        toggleBtn.title = drawerLabel;
        toggleBtn.setAttribute('aria-label', drawerLabel);
      }
    }

    function updateLayoutMode() {
      var width = pageWrapper.clientWidth;
      var nextWide = width >= DOCK_MIN_WIDTH;
      var nextDocked = nextWide && !desktopCollapsed;

      isWide = nextWide;
      if (nextDocked !== isDocked) {
        isDocked = nextDocked;
        document.documentElement.classList.toggle('prch-toc-docked', isDocked);
      }

      if (isWide && dialog.open) {
        restoreFocusOnClose = false;
        dialog.close();
      }

      updateToggleButtonState();
      scheduleSpy();
    }

    function scheduleLayoutUpdate() {
      if (layoutRaf) return;
      layoutRaf = window.requestAnimationFrame(function () {
        layoutRaf = 0;
        updateLayoutMode();
      });
    }

    function setActiveIndex(index) {
      if (index < 0 || index >= items.length) return;
      if (index === activeIndex) return;

      if (activeIndex >= 0 && activeIndex < items.length) {
        var prev = items[activeIndex];
        if (prev.asideLink) {
          prev.asideLink.classList.remove('is-active');
          prev.asideLink.removeAttribute('aria-current');
        }
        if (prev.dialogLink) {
          prev.dialogLink.classList.remove('is-active');
          prev.dialogLink.removeAttribute('aria-current');
        }
      }

      activeIndex = index;
      var curr = items[activeIndex];
      if (curr.asideLink) {
        curr.asideLink.classList.add('is-active');
        curr.asideLink.setAttribute('aria-current', 'location');
        if (isDocked) {
          keepLinkInView(asideScroll, curr.asideLink);
        }
      }
      if (curr.dialogLink) {
        curr.dialogLink.classList.add('is-active');
        curr.dialogLink.setAttribute('aria-current', 'location');
        if (dialog.open) {
          keepLinkInView(dialogScroll, curr.dialogLink);
        }
      }
    }

    function updateActiveHeading() {
      if (spyLocked) {
        return;
      }

      var scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      var docEl = document.documentElement;
      var atBottom = scrollY > 4 && (scrollY + window.innerHeight) >= (docEl.scrollHeight - 4);

      if (atBottom) {
        setActiveIndex(items.length - 1);
        return;
      }

      var threshold = getMenuBarHeight() + 28;
      var nextIdx = 0;
      for (var k = 0; k < items.length; k++) {
        var rect = items[k].el.getBoundingClientRect();
        if (rect.top <= threshold) {
          nextIdx = k;
        }
      }
      setActiveIndex(nextIdx);
    }

    function scheduleSpy() {
      if (spyRaf) return;
      spyRaf = window.requestAnimationFrame(function () {
        spyRaf = 0;
        updateActiveHeading();
      });
    }

    function clearSpyLockTimers() {
      if (spySettleTimer) {
        window.clearTimeout(spySettleTimer);
        spySettleTimer = 0;
      }
      if (spyMaxTimer) {
        window.clearTimeout(spyMaxTimer);
        spyMaxTimer = 0;
      }
    }

    function armSpySettleTimer() {
      if (spySettleTimer) {
        window.clearTimeout(spySettleTimer);
      }
      spySettleTimer = window.setTimeout(function () {
        spySettleTimer = 0;
        releaseSpyLock();
      }, SCROLL_SETTLE_MS);
    }

    function releaseSpyLock() {
      if (!spyLocked) return;
      spyLocked = false;
      clearSpyLockTimers();
      scheduleSpy();
    }

    function acquireSpyLock() {
      clearSpyLockTimers();
      spyLocked = true;
      armSpySettleTimer();
      spyMaxTimer = window.setTimeout(function () {
        spyMaxTimer = 0;
        releaseSpyLock();
      }, SCROLL_MAX_LOCK_MS);
    }

    function navigateToIndex(index, fromDialog) {
      var item = items[index];
      if (!item) return;

      if (fromDialog && dialog.open) {
        restoreFocusOnClose = false;
        dialog.close();
      }

      setActiveIndex(index);

      var offset = getMenuBarHeight() + 18;
      var scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      var targetTop = item.el.getBoundingClientRect().top + scrollY - offset;

      acquireSpyLock();

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });

      if (window.history && typeof window.history.pushState === 'function') {
        try {
          window.history.pushState(null, '', item.href);
        } catch (err) {
          // ignore origin/history errors
        }
      }
    }

    // ---- Wire interactions ----
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        if (isWide) {
          desktopCollapsed = !desktopCollapsed;
          writeCollapsedPref(desktopCollapsed);
          updateLayoutMode();
        } else {
          if (dialog.open) {
            restoreFocusOnClose = true;
            dialog.close();
          } else {
            restoreFocusOnClose = true;
            if (typeof dialog.showModal === 'function') {
              dialog.showModal();
            } else {
              dialog.setAttribute('open', '');
            }
            updateToggleButtonState();
            if (activeIndex >= 0 && items[activeIndex] && items[activeIndex].dialogLink) {
              keepLinkInView(dialogScroll, items[activeIndex].dialogLink);
            }
          }
        }
      });
    }

    closeBtn.addEventListener('click', function () {
      restoreFocusOnClose = true;
      dialog.close();
    });

    // Click on ::backdrop closes dialog
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var rect = dialog.getBoundingClientRect();
      var inside = (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      );
      if (!inside) {
        restoreFocusOnClose = true;
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      updateToggleButtonState();
      var shouldRestore = restoreFocusOnClose;
      restoreFocusOnClose = true;
      if (shouldRestore && toggleBtn && toggleBtn.isConnected) {
        try {
          toggleBtn.focus({ preventScroll: true });
        } catch (err) {
          toggleBtn.focus();
        }
      }
    });

    // Handle Escape (mdBook's searcher.js calls preventDefault on Escape, which blocks
    // native <dialog> Escape dismissal) and prevent chapter/search/help shortcuts while open.
    document.addEventListener('keydown', function (e) {
      if (!dialog.open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        restoreFocusOnClose = true;
        dialog.close();
        return;
      }
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === '/' ||
        e.key === 's' ||
        e.key === '?'
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // Observe #page-wrapper width changes (sidebar toggle, drag resize, viewport resize)
    // and <main> height/size changes (async images, Mermaid SVGs, <details>, late fonts).
    if (typeof window.ResizeObserver === 'function') {
      var wrapperObserver = new window.ResizeObserver(scheduleLayoutUpdate);
      wrapperObserver.observe(pageWrapper);

      var mainObserver = new window.ResizeObserver(scheduleSpy);
      mainObserver.observe(main);
    }

    // Fallback for environments or image loads that settle layout inside <main>
    main.addEventListener('load', function (e) {
      if (e.target && e.target.tagName === 'IMG') {
        scheduleSpy();
      }
    }, true);

    window.addEventListener('scroll', function () {
      if (spyLocked) {
        armSpySettleTimer();
        return;
      }
      scheduleSpy();
    }, { passive: true });

    if (SUPPORTS_SCROLLEND) {
      window.addEventListener('scrollend', function () {
        if (spyLocked) {
          releaseSpyLock();
        }
      }, { passive: true });
    }

    function onUserScrollInterrupt() {
      if (spyLocked) {
        releaseSpyLock();
      }
    }
    window.addEventListener('wheel', onUserScrollInterrupt, { passive: true });
    window.addEventListener('touchstart', onUserScrollInterrupt, { passive: true });
    window.addEventListener('keydown', function (e) {
      if (!spyLocked) return;
      if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
        return;
      }
      releaseSpyLock();
    }, { passive: true });

    window.addEventListener('resize', function () {
      scheduleLayoutUpdate();
      scheduleSpy();
    }, { passive: true });
    window.addEventListener('hashchange', function () {
      if (spyLocked) {
        releaseSpyLock();
      } else {
        scheduleSpy();
      }
    });
    window.addEventListener('load', scheduleSpy);

    // Initial layout & active state
    updateLayoutMode();
    updateActiveHeading();
  }

  ready(init);
})();
