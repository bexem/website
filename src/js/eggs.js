/*
 * eggs.js — the jokes, kept out of the terminal so that file stays readable.
 *
 * Loaded after terminal.js, which exposes window.bexemTerminal. If that is
 * missing, this does nothing and the prompt still works without the jokes.
 */
(function () {
    "use strict";

    var terminal = window.bexemTerminal;
    if (!terminal) return;

    var write = terminal.write;

    function stage(lines, step, done) {
        if (!step) {
            lines.forEach(write);
            window.setTimeout(done, 1400);
            return;
        }

        lines.forEach(function (line, index) {
            window.setTimeout(function () {
                write(line);
            }, index * step);
        });

        window.setTimeout(done, lines.length * step + 1100);
    }

    terminal.onCommand(function (command) {
        if (command === "42") {
            write("the answer to life, the universe, and everything.");
            write("hence the monitor model.");
            return true;
        }

        if (command === "el psy kongroo" || command === "el psy congroo") {
            write("el psy kongroo.");
            write("world line unchanged. divergence 1.048596.");
            return true;
        }

        if (command === "hcf" || command === "halt" || command === "halt and catch fire") {
            write("halt and catch fire.");
            terminal.setPower(false);
            return true;
        }

        if (command === "xyzzy") {
            write("nothing happens.");
            return true;
        }

        if (command.indexOf("sudo") === 0) {
            if (command.indexOf("make me a sandwich") !== -1) {
                write("ok.");
                return true;
            }
            write("emanuele is not in the sudoers file. this incident has been reported.");
            return true;
        }

        if (command.indexOf("rm -rf") === 0) {
            stage(
                [
                    "rm: descending into /mnt/user ...",
                    "rm: removing 14,382 files from /mnt/user/movies",
                    "rm: removing /mnt/user/tvseries",
                    "rm: removing /mnt/user/anime",
                    "rm: removing /mnt/user/backups",
                    "removing /etc/passwd",
                    "removing / ...",
                    "kernel panic - not syncing: No working init found."
                ],
                terminal.reduceMotion() ? 0 : 260,
                function () {
                    terminal.setPower(false);
                }
            );
            return true;
        }

        if (command === "uptime") {
            write(" 02:42:00 up 42 days,  1:00,  1 user,  load average: 0.00, 0.00, 0.42");
            return true;
        }

        if (command === "ping" || command.indexOf("ping ") === 0) {
            var host = command.replace(/^ping\s*/, "") || "bexem.xyz";
            write("PING " + host + " (192.0.2.42): 56 data bytes");
            write("64 bytes from 192.0.2.42: icmp_seq=0 ttl=42 time=42.0 ms");
            write("64 bytes from 192.0.2.42: icmp_seq=1 ttl=42 time=42.0 ms");
            write("--- " + host + " ping statistics ---");
            write("2 packets transmitted, 2 received, 0.0% packet loss");
            return true;
        }

        if (command === "cat") {
            write("    /\\_/\\");
            write("   ( o.o )   one cat");
            write("    > ^ <");
            return true;
        }

        if (command === "htop") {
            var processes = [
                ["PID", "USER", "CPU%", "MEM%", "COMMAND", ""],
                ["1", "root", "0.0", "0.1", "init", ""],
                ["42", "root", "42.0", "4.2", "deep-thought", ""],
                ["512", "daisy", "0.0", "0.0", "asleep", "not a process"],
                ["1969", "root", "0.1", "1.2", "commodore-64", ""],
                ["1987", "root", "0.4", "2.0", "simcity", ""],
                ["1998", "root", "0.2", "1.8", "neverwinter-nights", ""],
                ["2009", "root", "0.1", "1.4", "baldurs-gate", ""],
                ["2042", "root", "0.0", "0.1", "hal9000", "idle, and lying about it"]
            ];

            processes.forEach(function (row) {
                write(
                    row[0].padStart(5) + "  " + row[1].padEnd(9) +
                    row[2].padStart(5) + row[3].padStart(5) + "  " +
                    row[4] + (row[5] ? "   " + row[5] : "")
                );
            });
            return true;
        }

        if (command === "df" || command === "df -h") {
            var filesystems = [
                ["Filesystem", "Size", "Used", "Avail", "Use%", "Mounted on"],
                ["/dev/md1", "42T", "41T", "1T", "98%", "/mnt/everything"],
                ["/dev/md2", "42T", "42T", "0T", "100%", "/mnt/backups-of-the-backups"],
                ["/dev/nvme0n1", "640K", "640K", "0K", "100%", "/mnt/enough-for-anyone"],
                ["/dev/null", "inf", "-", "-", "-", "swallowed, not saved"]
            ];

            filesystems.forEach(function (row) {
                write(
                    row[0].padEnd(15) + row[1].padStart(5) +
                    row[2].padStart(6) + row[3].padStart(6) +
                    row[4].padStart(6) + "  " + row[5]
                );
            });
            return true;
        }

        if (command === "uname" || command === "uname -a") {
            write("Linux bexem 7.4.1-Unraid #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux");
            return true;
        }

        if (command === "digivolve") {
            write("PlexCache digivolved into PlexCache-D.");
            write("it learned web dashboard, scheduled runs and remote users.");
            return true;
        }

        if (command === "exit" || command === "logout") {
            write("there is no exit. try hcf.");
            return true;
        }

        return false;
    });
})();
