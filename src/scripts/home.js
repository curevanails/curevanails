/* ═══════════════════════════════════════════════════════════════════════
   Cure Và · the homepage (/preview-index) — section behaviour
   ───────────────────────────────────────────────────────────────────────
   PORTED from the design build's inline script (handlers 6, 6b, 7, 8, 12
   and 13). The shared runtime (design/version-h/js/runtime.js, loaded by
   the VersionH layout) already owns the preloader, reveals, cursor, nav
   and menu; nothing here repeats them.

   Dropped in the port, with the sections they drove: the sessions rail's
   drag (the bundles are a price list now), the membership slider (the
   tiers sit side by side), the chapter HUD, the front-end-only waitlist
   stub (WaitlistForm posts to /api/waitlist) and the ritual builder.

   Every handler is an enhancement. With JavaScript off the page shows the
   first manifesto word, all six nail layers with their copy, and the lens
   drifting on its own — the same content, without the controls.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
	"use strict";
	var doc = document;
	function $(s, c) { return (c || doc).querySelector(s); }
	function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
	var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
	var fine = matchMedia("(pointer: fine)").matches;
	var rich = fine && !reduce;
	function raf(fn) { return requestAnimationFrame(fn); }

	/* ── manifesto — three words, three pictures ─────────────────────────── */
	(function () {
		var words = $$(".mword"), caps = ["Bare", "Natural", "Intentional"];
		if (!words.length) return;
		var shots = [$("#ms0"), $("#ms1"), $("#ms2")],
			says = [$("#s1"), $("#s2"), $("#s3")],
			cap = $("#maniCap"), stack = $(".mani-stack"), at = 0;
		/* the markup ships plain buttons; the tab semantics arrive with the
		   behaviour that makes them true */
		var tablist = $(".mani-words");
		if (tablist) tablist.setAttribute("role", "tablist");
		words.forEach(function (w, n) {
			w.setAttribute("role", "tab");
			w.setAttribute("aria-selected", n === 0 ? "true" : "false");
			w.tabIndex = n === 0 ? 0 : -1;
		});
		says.forEach(function (p, n) {
			if (!p) return;
			p.setAttribute("role", "tabpanel");
			if (words[n]) p.setAttribute("aria-labelledby", words[n].id);
		});
		function hideFromAT(el, off) {
			if (off) el.setAttribute("aria-hidden", "true");
			else el.removeAttribute("aria-hidden");
		}
		function show(i) {
			if (i === at) return;
			at = i;
			words.forEach(function (w, n) {
				w.classList.toggle("on", n === i);
				w.setAttribute("aria-selected", n === i ? "true" : "false");
				w.tabIndex = n === i ? 0 : -1;
			});
			shots.forEach(function (s, n) {
				if (!s) return;
				s.classList.toggle("on", n === i);
				hideFromAT(s, n !== i);
			});
			says.forEach(function (p, n) {
				if (!p) return;
				if (n === i) {
					p.hidden = false;
					raf(function () { p.classList.add("on"); });
				} else {
					p.classList.remove("on");
					p.hidden = true;
				}
			});
			if (cap) cap.textContent = caps[i];
		}
		words.forEach(function (w, i) {
			/* a pointer gets the wipe; the keyboard gets a plain cross-fade
			   (.kb on the stack while a key drives it; a click with
			   detail 0 is Enter or Space on the button) */
			w.addEventListener("click", function (e) {
				if (stack) stack.classList.toggle("kb", e.detail === 0);
				show(i);
			});
			if (rich) w.addEventListener("pointerenter", function () {
				if (stack) stack.classList.remove("kb");
				show(i);
			});
			w.addEventListener("keydown", function (e) {
				var k = e.key, last = words.length - 1;
				var next = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % words.length
					: k === "ArrowLeft" || k === "ArrowUp" ? (i + last) % words.length
					: k === "Home" ? 0 : k === "End" ? last : -1;
				if (next < 0) return;
				e.preventDefault();
				if (stack) stack.classList.add("kb");
				show(next);
				words[next].focus();
			});
		});
	})();

	/* ── anatomy — six layers, one open at a time (an accordion) ─────────
	   Enter/Space opens a row; Up/Down/Home/End move between rows. Hover
	   never opens one: each carries a paragraph and a chip list, and a
	   pointer crossing the list would rewrite it six times. The markup
	   ships every row open, for the page with scripting off. */
	(function () {
		var list = $("#naList");
		if (!list) return;
		var rows = $$(".na-row", list),
			panels = rows.map(function (t) { return doc.getElementById(t.getAttribute("aria-controls")); }),
			items = rows.map(function (t) { return t.parentNode; }),
			bands = $$(".na-band"),
			shots = $$("#naShot img"),
			cap = $("#naCap"),
			at = -1;
		function nameOf(i) {
			var el = rows[i].querySelector(".na-name");
			return el ? el.textContent : "";
		}
		function show(i) {
			if (i === at) return;
			at = i;
			rows.forEach(function (t, n) { t.setAttribute("aria-expanded", n === i ? "true" : "false"); });
			items.forEach(function (li, n) { li.classList.toggle("on", n === i); });
			panels.forEach(function (p, n) { if (p) p.hidden = n !== i; });
			bands.forEach(function (p, n) { p.classList.toggle("on", n === i); });
			/* the five stacked pictures behind the open one are not content */
			shots.forEach(function (p, n) {
				p.classList.toggle("on", n === i);
				if (n === i) p.removeAttribute("aria-hidden");
				else p.setAttribute("aria-hidden", "true");
			});
			if (cap) cap.textContent = nameOf(i);
		}
		show(0);
		rows.forEach(function (t, i) {
			t.addEventListener("click", function () { show(i); });
			t.addEventListener("keydown", function (e) {
				var n = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1
					: e.key === "Home" ? -99 : e.key === "End" ? 99 : 0;
				if (!n) return;
				e.preventDefault();
				var to = n === -99 ? 0 : n === 99 ? rows.length - 1 : (i + n + rows.length) % rows.length;
				rows[to].focus();
			});
		});
	})();

	/* ── the lens — pointer, touch and arrow keys write --lx / --ly ──────── */
	(function () {
		var wrap = $("#lens"), stage = $("#lensStage") || wrap;
		if (!wrap) return;
		var frame = 0, nx = 50, ny = 46, live = false, lr = 0;
		/* the ring stays inside the frame; its radius is measured on load and
		   resize, never per pointer move */
		function metrics() {
			var ring = $(".lens-ring", wrap);
			lr = ring ? ring.offsetWidth / 2 + 2 : 0;
		}
		metrics();
		addEventListener("resize", metrics, { passive: true });
		function inside(x, y, r) {
			var mx = r.width ? (lr / r.width) * 100 : 0,
				my = r.height ? (lr / r.height) * 100 : 0;
			nx = Math.max(mx, Math.min(100 - mx, x));
			ny = Math.max(my, Math.min(100 - my, y));
		}
		function push() {
			frame = 0;
			wrap.style.setProperty("--lx", nx.toFixed(1) + "%");
			wrap.style.setProperty("--ly", ny.toFixed(1) + "%");
		}
		function take() { if (!live) { live = true; wrap.classList.add("live"); } }
		function move(e) {
			var r = stage.getBoundingClientRect();
			inside(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100, r);
			take();
			if (!frame) frame = raf(push);
		}
		stage.addEventListener("pointermove", move, { passive: true });
		stage.addEventListener("pointerdown", move, { passive: true });
		/* a group, not an application: the photograph, the hidden list of
		   what is outside the lens and the legend all stay readable, and the
		   arrow keys still move the lens while it has focus */
		wrap.tabIndex = 0;
		wrap.setAttribute("role", "group");
		wrap.setAttribute("aria-label",
			"A lens over the studio: inside it, our room; outside it, the air of a typical salon. Move it with the pointer or the arrow keys.");
		wrap.addEventListener("keydown", function (e) {
			var dx = e.key === "ArrowRight" ? 6 : e.key === "ArrowLeft" ? -6 : 0;
			var dy = e.key === "ArrowDown" ? 6 : e.key === "ArrowUp" ? -6 : 0;
			if (!dx && !dy) return;
			e.preventDefault();
			take();
			inside(nx + dx, ny + dy, stage.getBoundingClientRect());
			if (!frame) frame = raf(push);
		});
	})();

	/* ── menu — the picture that follows a mouse ─────────────────────────── */
	if (rich) (function () {
		var list = $("#mlist"), float_ = $("#mfloat");
		if (!list || !float_) return;
		/* the picture eases toward the pointer (0.18 of the gap a frame), so
		   it trails the mouse a touch instead of being glued to it */
		var shots = $$("img", float_), frame = 0, x = 0, y = 0, cx = 0, cy = 0, placed = false;
		function push() {
			cx += (x - cx) * 0.18;
			cy += (y - cy) * 0.18;
			if (Math.abs(x - cx) < 0.3 && Math.abs(y - cy) < 0.3) { cx = x; cy = y; }
			float_.style.setProperty("--fx", cx.toFixed(1) + "px");
			float_.style.setProperty("--fy", cy.toFixed(1) + "px");
			frame = cx === x && cy === y ? 0 : raf(push);
		}
		$$(".mrow", list).forEach(function (row) {
			var i = +row.getAttribute("data-i");
			row.addEventListener("pointerenter", function (e) {
				if (e.pointerType !== "mouse") return;
				shots.forEach(function (s, n) { s.classList.toggle("on", n === i); });
				float_.style.setProperty("--fo", "1");
				float_.style.setProperty("--fs", "1");
			});
			row.addEventListener("pointermove", function (e) {
				if (e.pointerType !== "mouse") return;
				x = e.clientX; y = e.clientY;
				/* the first move places it, so it never sweeps in from a corner */
				if (!placed) { placed = true; cx = x; cy = y; }
				if (!frame) frame = raf(push);
			}, { passive: true });
			row.addEventListener("pointerleave", function () {
				float_.style.setProperty("--fo", "0");
				float_.style.setProperty("--fs", ".95");
			});
		});
	})();

	/* ── the phone's floating call to action ─────────────────────────────
	   It duplicates the waitlist button, so it appears once the hero is
	   behind you and stands down whenever a real waitlist button, or the
	   footer, is on screen — it never covers the thing it points at. */
	(function () {
		var fab = $("#fab"), hero = $("#hero");
		if (!fab || !hero || !("IntersectionObserver" in window)) return;
		var past = false, seen = new Set();
		function sync() { fab.classList.toggle("on", past && seen.size === 0); }
		new IntersectionObserver(function (en) {
			past = !en[0].isIntersecting; sync();
		}, { threshold: 0, rootMargin: "-45% 0px 0px 0px" }).observe(hero);
		var io = new IntersectionObserver(function (en) {
			en.forEach(function (e) {
				if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
			});
			sync();
		}, { threshold: 0 });
		["#waitlist", "#close", ".foot"].forEach(function (s) {
			var el = $(s);
			if (el) io.observe(el);
		});
	})();

	/* ── the founder quote, where scroll-driven CSS is missing ───────────── */
	(function () {
		var q = $("#quote");
		if (!q) return;
		var native = window.CSS && CSS.supports && CSS.supports("animation-timeline", "view()");
		if (native || reduce || !("IntersectionObserver" in window)) {
			if (reduce) $$("w", q).forEach(function (w) { w.classList.add("lit"); });
			return;
		}
		new IntersectionObserver(function (en, io) {
			if (!en[0].isIntersecting) return;
			io.disconnect();
			$$("w", q).forEach(function (w, i) {
				setTimeout(function () { w.classList.add("lit"); }, 40 * i);
			});
		}, { threshold: 0.25 }).observe(q);
	})();
})();
