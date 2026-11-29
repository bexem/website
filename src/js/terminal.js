/*
 * terminal.js — the prompt.
 * Enhancement only: every section, link and heading is already in the HTML.
 * If this file fails, the site still works with the nav.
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

    var HELP = [
        "help ......... this list",
        "about ........ who I am",
        "services ..... what I take on",
        "projects ..... things I built",
        "contact ...... how to reach me",
        "whoami ....... one line",
        "email ........ the address",
        "ls ........... section list",
        "clear ........ empty the output"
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
            write(SECTIONS.join("  "));
            return;
        }

        if (command === "whoami") {
            write("emanuele bergamini — registered general nurse, blackburn");
            return;
        }

        if (command === "email" || command === "mail") {
            write(detail('a[href^="mailto:"]', "web@bexem.xyz"));
            return;
        }

        if (SECTIONS.indexOf(command) !== -1) {
            go(command);
            return;
        }

        write("command not found: " + command + " — try help");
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
})();
