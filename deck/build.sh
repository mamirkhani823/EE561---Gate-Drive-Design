#!/bin/sh
# Assemble deck/index.html from src/*.html
cd "$(dirname "$0")"
{
cat <<'HEAD'
<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gate Drive Design for Power Switches — EE561, METU</title>
<link rel="stylesheet" href="deck.css">
</head>
<body>
<div id="stage"><div id="deck">
<div id="progress"></div>
HEAD
cat src/p1.html src/p2.html src/p3.html src/p4.html
cat <<'TAIL'
</div></div>
<div id="notes"></div><nav id="indexPanel"></nav><button id="indexBtn" title="Index (I)">☰</button><div id="overview"></div><div id="black"></div><div id="zoom"></div>
<button class="navbtn" id="prevb">◀</button><button class="navbtn" id="nextb">▶</button>
<script src="js/gdsim.js"></script>
<script src="js/kit.js"></script>
<script src="js/math.js"></script>
<script src="js/sch.js"></script>
<script src="js/figs.js"></script>
<script src="js/figs2.js"></script>
<script src="js/figs3.js"></script>
<script src="js/figs4.js"></script>
<script src="js/deck.js"></script>
<script src="js/sims.js"></script>
<script src="js/bootpit.js"></script>
<script src="js/wx2.js"></script>
<script src="js/ganfig.js"></script>
<script src="js/pcbfig.js"></script>
</body>
</html>
TAIL
} > index.html
echo "built index.html ($(grep -c '<section class="slide' index.html) slides)"
