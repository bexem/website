/*
 * terminal.js — the prompt, the navigation and the power button.
 * Enhancement only: every section, link and heading is already in the HTML.
 * If this file fails, the site still works with the nav.
 *
 * The jokes live in eggs.js and register themselves through the small API at
 * the bottom of this file, so this stays readable as the thing that runs the
 * terminal rather than a bag of gags.
 */
(function () {
    "use strict";

    var root = document.documentElement;
    root.classList.add("js-ready");

    var form = document.querySelector("[data-terminal-form]");
    if (!form) return;

    var input = form.querySelector("input");
    var output = document.getElementById("terminal-output");
    var screen = document.getElementById("main");
    var led = document.querySelector("[data-led]");
    var monitorScreen = document.querySelector("[data-screen]");
    var powerButton = document.querySelector("[data-power]");
    var noSignal = document.querySelector("[data-no-signal]");
    var bar = document.querySelector(".terminal-bar");
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-row a[href^="#"]'));

    var SECTIONS = ["about", "services", "projects", "contact"];
    var HOME = "top";
    var handlers = [];

    var HELP = [
        "help ......... this list",
        "home ......... back to the top",
        "about ........ who I am",
        "services ..... what I take on",
        "projects ..... things I built",
        "contact ...... how to reach me",
        "whoami ....... one line",
        "history ...... how I got here",
        "email ........ the address",
        "ls ........... section list",
        "clear ........ empty the output",
        "(a few commands are undocumented)"
    ];

    var HISTORY = [
        "    1  take apart a commodore 64 to see how it worked",
        "    2  copy BASIC out of a magazine to program its robot, by hand",
        "    3  type it in at home and find the typo",
        "    4  play neverwinter nights on my sister's pc",
        "    5  itis a. volta",
        "    6  one usb stick, every pc in the shop, xp through 7",
        "    7  a year of computer engineering, then my father got ill",
        "    8  trained as a nurse, kept fixing everyone else's computers",
        "    9  years later: unraid in the spare room",
        "   10  still here"
    ];

    function reduceMotion() {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function scrollToEnd() {
        if (!screen) return;
        screen.scrollTop = screen.scrollHeight;
    }

    function write(text) {
        if (!output) return;
        var line = document.createElement("p");
        line.textContent = text;
        output.appendChild(line);
        while (output.children.length > 12) {
            output.removeChild(output.firstChild);
        }
        scrollToEnd();
    }

    function pulseLed() {
        if (!led || reduceMotion()) return;
        led.classList.remove("is-lit");
        window.setTimeout(function () {
            led.classList.add("is-lit");
        }, 90);
    }

    function markCurrent() {
        var hash = window.location.hash;
        navLinks.forEach(function (link) {
            if (link.getAttribute("href") === hash) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    function go(id) {
        var target = document.getElementById(id);
        if (!target) return;

        if (window.location.hash !== "#" + id) {
            window.location.hash = "#" + id;
        }

        var heading = target.querySelector("h1, h2");
        if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
        }

        target.scrollIntoView({
            behavior: reduceMotion() ? "auto" : "smooth",
            block: "start"
        });
    }

    function detail(selector, fallback) {
        var link = document.querySelector(selector);
        if (!link) return fallback;
        var href = link.getAttribute("href") || "";
        return href.replace(/^mailto:/, "") || fallback;
    }

    function setPower(on) {
        root.classList.toggle("screen-off", !on);

        if (powerButton) {
            powerButton.setAttribute("aria-pressed", String(on));
            powerButton.setAttribute("aria-label", on ? "Turn the screen off" : "Turn the screen on");
        }
        if (noSignal) noSignal.setAttribute("aria-hidden", String(on));
        if (screen) screen.setAttribute("aria-hidden", String(!on));
        if (bar) bar.setAttribute("aria-hidden", String(!on));

        if (!on && powerButton) powerButton.focus();
    }

    function run(raw) {
        var command = raw.trim().toLowerCase();

        if (!command) return;

        if (command === "clear") {
            if (output) output.textContent = "";
            return;
        }

        write("> " + command);
        pulseLed();

        if (command === "help" || command === "?") {
            HELP.forEach(write);
            return;
        }

        if (command === "ls") {
            write(["home"].concat(SECTIONS).join("  "));
            return;
        }

        if (command === "home" || command === "top" || command === "cd" || command === "cd ~") {
            go(HOME);
            return;
        }

        if (SECTIONS.indexOf(command) !== -1) {
            go(command);
            return;
        }

        if (command === "history") {
            HISTORY.forEach(write);
            return;
        }

        if (command === "whoami") {
            write("emanuele bergamini. registered general nurse, england.");
            return;
        }

        if (command === "email" || command === "mail") {
            write(detail('a[href^="mailto:"]', "web@bexem.xyz"));
            return;
        }

        for (var index = 0; index < handlers.length; index++) {
            if (handlers[index](command) === true) return;
        }

        write("command not found: " + command + ". try help.");
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        run(input.value);
        input.value = "";
    });

    input.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            input.value = "";
            if (output) output.textContent = "";
            event.preventDefault();
        }
    });

    window.addEventListener("hashchange", markCurrent);
    markCurrent();

    if (powerButton) {
        powerButton.addEventListener("click", function () {
            setPower(root.classList.contains("screen-off"));
        });
    }

    if (monitorScreen) {
        monitorScreen.addEventListener("click", function () {
            if (root.classList.contains("screen-off")) setPower(true);
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && root.classList.contains("screen-off")) {
            setPower(true);
        }
    });

    if (led && reduceMotion()) {
        led.classList.add("is-lit");
    }

    /*
     * The API eggs.js uses. A handler receives the command and returns true if
     * it took it; anything else falls through to "command not found".
     */
    window.bexemTerminal = {
        onCommand: function (handler) {
            handlers.push(handler);
        },
        write: write,
        setPower: setPower,
        reduceMotion: reduceMotion
    };
})();
