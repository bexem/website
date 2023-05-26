---
title: PlexCache
author: bexem
pubDatetime: 2023-05-23T23:45:31+01
postSlug: project-plexcache
featured: true
draft: false
tags:
  - Projects
  - Python
  - Script
description:
  Automate Plex media management. Efficiently transfer media from the On Deck/Watchlist to the cache, and seamlessly move watched media back to their respective locations.
---
<https://github.com/bexem/PlexCache>

This Python script reduces energy consumption by minimizing the need to spin up the array/disk(s) when watching recurrent media like TV series. It achieves this by moving the media from the OnDeck and watchlist media for the main user and other users. For TV shows/anime, it also fetches the next specified number of episodes.

The project contains two scripts: a setup script and a main script. The setup script prompts the user to specify the folders where the media is stored and fetches the mapped Plex media paths and will create the settings file, which can also be created/edited manually.
The script should be compatible with other systems, especially Linux-based ones, although I have primarily tested it on Unraid with plex as docker container. Work has been done to improve Windows interoperability. While I cannot  support every case, it's worth checking the GitHub issues to see if your specific case has already been discussed. I will still try to help out, but please note that I make no promises in providing assistance for every scenario. It is highly advised to use the setup script.

# The script can:
- Fetch a specified number of episodes from the "onDeck" for the main user and other users;
- Skip fetching onDeck media for specified users;
- Fetch a specified number of episodes from the "watchlist" for the main user and other users;
- Skip fetching watchlist media for specified users;
- Search only the specified libraries;
- Check for free space before moving any file;
- Move watched media present on the cache drive back to the array;
- Move relative subtitles along with the media moved to or from the cache;
- Filter media older than a specified number of days;
- Run in debug mode for testing;
- Use of a log file for easy debugging;
- Use caching system to avoid wastful memory usage and cpu cycles;
- Use of multitasking to optimize file transfer time;
- Exit the script if any active session or skip the currently playing media;
- Find your missing unicorn;

For more info: <https://github.com/bexem/PlexCache>