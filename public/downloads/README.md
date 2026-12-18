# Adding a download

**Committee:** on the editing screen open **Resources**, add an item and upload the file. Saving publishes it; a PDF gets its cover picture, size and page count during the deploy.

**By hand:** put the document in this directory with a stable, web-safe filename and add a Markdown entry under `src/content/resources/` whose `file` is `downloads/<filename>` (or `/downloads/<filename>`, as the editing screen writes it). The deploy runs `python3 scripts/build-resources.py`, which draws covers into `src/assets/resources/generated/` (not committed); run it locally to see them.

An item whose file is missing falls back to its link, or stays off the page if it has none.
