# Makes artifact/demo/index.html from public/index.html: the real app plus a "sample data" preview layer.
import pathlib
root=pathlib.Path(__file__).resolve().parents[2]
s=(root/"public/index.html").read_text()
s=s.replace('<title>Out &amp; About</title>','<title>Out &amp; About</title>\n<meta name="claude:search" content="A colourful app for finding things to do near a zip code, filtered by travel time, age, price and kind of fun, with a map, moods, a day planner and saved ideas in nine languages. This preview runs on sample places and events. Also called a local activity finder or family outings guide.">',1)
s=s.replace('<link rel="stylesheet" href="app.css">','''<link rel="stylesheet" href="app.css">
<style>
.demoBar{background:#1b1b1f;color:#fff;font:600 14px/1.4 "Nunito Sans",system-ui,sans-serif;padding:9px 16px;text-align:center}
.demoBar b{color:#ffd23f}
#locate,#iosTip,#install{display:none!important}
#map{background:repeating-linear-gradient(0deg,#e9efe6 0 39px,#dfe7da 39px 40px),#e9efe6}
</style>''',1)
s=s.replace('<header>','<div class="demoBar"><b>Preview:</b> the places and events here are sample data around 91405. The live app searches real places for any zip or postal code worldwide.</div>\n<header>',1)
s=s.replace('<script src="app.js" defer></script>','<script src="demo.js" defer></script>\n<script src="app.js" defer></script>',1)
(root/"artifact/demo/index.html").write_text(s)
print("ok")
