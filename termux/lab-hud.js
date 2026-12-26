const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync, exec } = require('child_process');

const PORT = 8080;
const HOST = '127.0.0.1';
const SD = '/storage/emulated/0/Stryker';
const CH = '/data/local/stryker/release';
const BB = '/data/adb/magisk/busybox';

const run = (cmd) => {
  try { return execSync(cmd, { encoding: 'utf8', timeout: 4000 }).trim(); }
  catch { return ''; }
};

const listFiles = (dir, ext) => {
  try {
    return fs.readdirSync(dir)
      .filter(f => !ext || f.endsWith(ext))
      .map(f => {
        const st = fs.statSync(path.join(dir, f));
        return { name: f, dir: path.basename(dir), size: (st.size / 1024).toFixed(1) + ' KB', mtime: st.mtimeMs };
      })
      .sort((a, b) => b.mtime - a.mtime);
  } catch { return []; }
};

const getLatestCsv = () => {
  const reports = listFiles(path.join(SD, 'reports'), '.csv');
  if (!reports.length) return { file: 'None', aps: [], clients: [] };
  const raw = fs.readFileSync(path.join(SD, 'reports', reports[0].name), 'utf8');
  const aps = [], clients = [];
  let inClients = false;
  for (const line of raw.split('\n')) {
    if (line.startsWith('Station MAC')) { inClients = true; continue; }
    const c = line.split(',').map(s => s.trim());
    if (!inClients && c.length >= 14 && /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(c[0])) {
      aps.push({ bssid: c[0], ch: c[3], pwr: c[8], enc: c[5], essid: c[13] || '<hidden>' });
    } else if (inClients && c.length >= 6 && /^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(c[0])) {
      clients.push({ mac: c[0], pwr: c[3], pkts: c[4], bssid: c[5] || '(not associated)' });
    }
  }
  return { file: reports[0].name, aps, clients };
};

const getTelemetry = () => {
  const mem = run("awk '/^MemTotal:/{t=$2}/^MemAvailable:/{a=$2}/^MemFree:/{f=$2}END{if(a==0)a=f;u=t-a;printf \"%d/%dMB (%d%%)\",u/1024,t/1024,(t>0?int(u*100/t):0)}' /proc/meminfo");
  const disk = run("df -h /storage/emulated/0 2>/dev/null | awk 'NR==2{print $4 \" free (\" $5 \")\"}' ") || '?';
  const w0 = run("ip -4 addr show wlan0 2>/dev/null | awk '/inet /{print $2; exit}'") || 'no-ip';
  const gw = run("ip route show 2>/dev/null | awk '/default/{print $3; exit}'") || 'none';
  const rootInfo = run('su -mm -c "sh /data/data/com.termux/files/home/.hud_root.sh"');
  const kv = Object.fromEntries(rootInfo.split('\n').map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; }));
  const caps = [...listFiles(path.join(SD, 'captured'), '.cap'), ...listFiles(path.join(SD, 'hs'), '.cap')];
  const wls = listFiles(path.join(SD, 'wordlists'));
  const log = run(`tail -n 20 "${SD}/stryker.log" 2>/dev/null`) || 'No stryker.log entries found.';
  return {
    ram: mem || '?', bat: kv.BAT || '?', disk, w0, gw,
    chroot: kv.CH || 'UNMOUNTED', usb: kv.USB || 'none', mode: kv.MODE || 'none',
    drv: kv.DRV || 'none', procs: (kv.PROCS || 'idle').trim(), dev: { mod: kv.MOD || '?', and: kv.AND || '?', ker: kv.KER || '?', mag: kv.MAG || '?', temp: kv.TEMP || '?', bstat: kv.BSTAT || '?', up: kv.UP || '?' },
    caps, wls, scan: getLatestCsv(), log
  };
};

const doAction = (act) => {
  if (act === 'mon') {
    run(`su -mm -c '${BB} env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin ${BB} chroot ${CH} sh -c "ip link set wlan1 down && iw dev wlan1 set type monitor && ip link set wlan1 up"'`);
    return { ok: true, msg: 'wlan1 switched to monitor mode.' };
  }
  if (act === 'man') {
    run(`su -mm -c '${BB} env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin ${BB} chroot ${CH} sh -c "ip link set wlan1 down && iw dev wlan1 set type managed && ip link set wlan1 up"'`);
    return { ok: true, msg: 'wlan1 switched to managed mode.' };
  }
  if (act === 'mount') {
    run('su -mm -c "sh /data/adb/service.d/stryker_mount.sh; [ -f /data/local/stryker/sync_dns.sh ] && sh /data/local/stryker/sync_dns.sh || true"');
    return { ok: true, msg: 'Chroot remounted.' };
  }
  if (act === 'scan20') {
    const ts = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 12);
    run(`su -mm -c "mkdir -p ${SD}/reports"`);
    exec(`su -mm -c '${BB} env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin ${BB} chroot ${CH} sh -c "ip link set wlan1 down && iw dev wlan1 set type monitor && ip link set wlan1 up && timeout 20 airodump-ng --band bg --ignore-negative-one --write-interval 5 --output-format csv -w /sdcard/Stryker/reports/webscan_${ts} wlan1"'`);
    return { ok: true, msg: '20s auto-scan started! CSV will auto-save & appear shortly.' };
  }
  if (act === "killall") {
    run("su -mm -c \"pkill -9 -f 'airodump-ng|aireplay-ng|aircrack-ng|hydra|nmap|nuclei|pixie.py' 2>/dev/null || true\"");
    return { ok: true, msg: "All active lab tools stopped." };
  }
  if (act === "shutdown") {
    setTimeout(() => process.exit(0), 400);
    return { ok: true, msg: "WebHUD server stopped." };
  }
  if (act === 'killscan') {
    run('su -mm -c "pkill -9 airodump-ng 2>/dev/null || true"');
    return { ok: true, msg: 'Stopped active airodump-ng scans.' };
  }
  return { ok: false, msg: 'Unknown action.' };
};

const HTML = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KRI LAB HUD</title><style>
:root{--bg:#0b0f14;--card:#121821;--bdr:#1f2c3d;--c:#00e5ff;--g:#00e676;--r:#ff5252;--y:#ffd740;--t:#e6edf3;--m:#8b949e}
body{margin:0;background:var(--bg);color:var(--t);font:13px/1.4 monospace;padding:10px}
.hdr{border:1px solid var(--c);border-radius:8px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;background:var(--card)}
.hdr h1{margin:0;font-size:15px;color:var(--c)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-bottom:10px}
.box{background:var(--card);border:1px solid var(--bdr);border-radius:8px;padding:9px}
.lbl{color:var(--m);font-size:10px;text-transform:uppercase}.val{font-size:13px;font-weight:bold;margin-top:3px;word-break:break-all}
.ok{color:var(--g)}.bad{color:var(--r)}.warn{color:var(--y)}
.btns{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
button{background:#162231;color:var(--c);border:1px solid var(--c);border-radius:6px;padding:7px 10px;font:inherit;cursor:pointer}
button.scan{border-color:var(--g);color:var(--g)} button.stop{border-color:var(--r);color:var(--r)}
button:active{background:var(--c);color:#000}
#msg{color:var(--y);font-size:12px;margin-bottom:8px;min-height:16px}
.sec{background:var(--card);border:1px solid var(--bdr);border-radius:8px;padding:10px;margin-bottom:10px;overflow-x:auto}
.sec h2{margin:0 0 8px;font-size:12px;color:var(--y);border-bottom:1px solid var(--bdr);padding-bottom:4px;display:flex;justify-content:space-between}
a{color:var(--c);text-decoration:none}
table{width:100%;border-collapse:collapse;font-size:11px}th,td{text-align:left;padding:4px 5px;border-bottom:1px solid #1b2430}th{color:var(--c)}
pre{margin:0;font-size:11px;color:#9fb1c3;white-space:pre-wrap;max-height:160px;overflow:auto}
</style></head><body>
<div class="hdr"><h1>⚡ KRI WI-FI &amp; RE LAB HUD</h1><span id="ts" class="lbl">syncing...</span></div>
<div class="grid">
  <div class="box"><div class="lbl">RAM</div><div id="ram" class="val">-</div></div>
  <div class="box"><div class="lbl">Battery</div><div id="bat" class="val">-</div></div>
  <div class="box"><div class="lbl">Storage</div><div id="disk" class="val">-</div></div>
  <div class="box"><div class="lbl">Alpine Chroot</div><div id="ch" class="val">-</div></div>
  <div class="box"><div class="lbl">USB (<span id="uif">wlan1</span>)</div><div id="um" class="val">-</div></div>
  <div class="box"><div class="lbl">USB Driver</div><div id="drv" class="val">-</div></div>
  <div class="box"><div class="lbl">wlan0 / GW</div><div id="net" class="val">-</div></div>
  <div class="box"><div class="lbl">Active Tools</div><div id="procs" class="val">-</div></div>
</div>
<div class="btns">
  <button class="scan" onclick="act('scan20')">⚡ 20s Auto-Scan (Save CSV)</button>
  <button class="stop" onclick="act('killscan')">■ Stop Scan</button>
  <button class="stop" onclick="act('killall')">■ Stop All Tools</button>
  <button class="stop" onclick="act('shutdown')">⏻ Stop WebHUD</button>
  <button onclick="act('mon')">wlan1 → Monitor</button>
  <button onclick="act('man')">wlan1 → Managed</button>
  <button onclick="act('mount')">Remount Chroot</button>
  <button onclick="load()">↻ Refresh</button>
</div>
<div id="msg"></div>
<div class="sec"><h2><span>◆ Latest AP Scan (<span id="csvf">None</span>)</span><span id="csvdl"></span></h2>
  <table><thead><tr><th>BSSID</th><th>CH</th><th>PWR</th><th>ENC</th><th>ESSID</th></tr></thead><tbody id="aps"></tbody></table>
</div>
<div class="sec"><h2>◆ Connected Clients / Stations</h2>
  <table><thead><tr><th>Station MAC</th><th>PWR</th><th>Pkts</th><th>Connected BSSID</th></tr></thead><tbody id="cli"></tbody></table>
</div>
<div class="sec"><h2>◆ Handshakes (.cap) &amp; Wordlists</h2><div id="files" class="lbl"></div></div>
<div class="sec"><h2>◆ Device Details (Root)</h2><div id="devinfo" class="lbl">Loading...</div></div>
<div class="sec"><h2>◆ Stryker Log (Tail)</h2><pre id="log"></pre></div>
<script>
const E=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
async function act(a){
  const r=await (await fetch('/api/act?do='+a,{method:'POST'})).json();
  document.getElementById('msg').textContent=r.msg||'Done.';
  setTimeout(load, 800);
}
async function load(){
  const d=await (await fetch('/api/status')).json();
  document.getElementById('ts').textContent=new Date().toLocaleTimeString();
  document.getElementById('ram').textContent=d.ram;
  document.getElementById('bat').textContent=d.bat+'%';
  document.getElementById('disk').textContent=d.disk;
  const ch=document.getElementById('ch'); ch.textContent=d.chroot; ch.className='val '+(d.chroot==='MOUNTED'?'ok':'bad');
  document.getElementById('uif').textContent=d.usb;
  const um=document.getElementById('um'); um.textContent=d.mode; um.className='val '+(d.mode==='monitor'?'ok':'warn');
  document.getElementById('drv').textContent=d.drv;
  document.getElementById('net').textContent=d.w0+' | '+d.gw;
  const pr=document.getElementById('procs'); pr.textContent=d.procs; pr.className='val '+(d.procs==='idle'?'':'ok');
  document.getElementById('csvf').textContent=d.scan.file;
  document.getElementById('csvdl').innerHTML=d.scan.file!=='None'?'<a href="/dl?dir=reports&f='+encodeURIComponent(d.scan.file)+'">⬇ Download CSV</a>':'';
  document.getElementById('aps').innerHTML=d.scan.aps.length
    ? d.scan.aps.map(a=>'<tr><td>'+E(a.bssid)+'</td><td>'+E(a.ch)+'</td><td>'+E(a.pwr)+'</td><td>'+E(a.enc)+'</td><td>'+E(a.essid)+'</td></tr>').join('')
    : '<tr><td colspan="5">No APs in latest CSV. Tap "20s Auto-Scan" above.</td></tr>';
  document.getElementById('cli').innerHTML=d.scan.clients.length
    ? d.scan.clients.map(c=>'<tr><td>'+E(c.mac)+'</td><td>'+E(c.pwr)+'</td><td>'+E(c.pkts)+'</td><td>'+E(c.bssid)+'</td></tr>').join('')
    : '<tr><td colspan="4">No client stations captured yet.</td></tr>';
  document.getElementById('files').innerHTML='<b>CAP:</b> '+(d.caps.map(f=>'<a href="/dl?dir='+E(f.dir)+'&f='+encodeURIComponent(f.name)+'">'+E(f.name)+'</a> ('+f.size+')').join(', ')||'none')
    +'<br><b>WORDLISTS:</b> '+(d.wls.map(f=>E(f.name)+' ('+f.size+')').join(', ')||'none');
  document.getElementById('devinfo').innerHTML =
    "<b>Model:</b> "+E(d.dev.mod)+" | <b>Android:</b> "+E(d.dev.and)+" | <b>Root:</b> "+E(d.dev.mag)+
    "<br><b>Kernel:</b> "+E(d.dev.ker)+
    "<br><b>Battery:</b> "+E(d.dev.bstat)+" ("+E(d.dev.temp)+") | <b>Uptime:</b> "+E(d.dev.up);
  document.getElementById('log').textContent=d.log;
}
load(); setInterval(load, 5000);
</script></body></html>`;

http.createServer((req, res) => {
  const u = new URL(req.url, `http://${HOST}:${PORT}`);
  if (u.pathname === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(getTelemetry()));
  }
  if (u.pathname === '/api/act' && req.method === 'POST') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(doAction(u.searchParams.get('do'))));
  }
  if (u.pathname === '/dl') {
    const dir = u.searchParams.get('dir');
    const f = path.basename(u.searchParams.get('f') || '');
    if (['reports', 'captured', 'hs'].includes(dir) && f) {
      const fp = path.join(SD, dir, f);
      if (fs.existsSync(fp)) {
        res.writeHead(200, { 'Content-Disposition': `attachment; filename="${f}"` });
        return fs.createReadStream(fp).pipe(res);
      }
    }
    res.writeHead(404); return res.end('Not found');
  }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(HTML);
}).listen(PORT, HOST, () => {
  console.log(`\x1b[1;36m⚡ KRI LAB WEB HUD\x1b[0m running at \x1b[1;32mhttp://${HOST}:${PORT}\x1b[0m (Ctrl+C to stop)`);
});
