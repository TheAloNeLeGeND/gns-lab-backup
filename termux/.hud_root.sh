#!/system/bin/sh
CH="/data/local/stryker/release"
BB="/data/adb/magisk/busybox"

[ -d "$CH/proc/1" ] && echo "CH=MOUNTED" || echo "CH=UNMOUNTED"
echo "BAT=$(cat /sys/class/power_supply/battery/capacity 2>/dev/null || echo ?)"

U=""; M="none"; D="none"
for p in /sys/class/net/wlan*; do
  [ -e "$p" ] || continue
  case "$(readlink -f "$p/device" 2>/dev/null)" in
    *usb*) U="${p##*/}"; D="$(basename "$(readlink -f "$p/device/driver" 2>/dev/null)" 2>/dev/null)" ;;
  esac
done
if [ -n "$U" ] && [ -d "$CH/proc/1" ]; then
  M="$($BB env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin $BB chroot "$CH" iw dev "$U" info 2>/dev/null | awk '/type/{print $2; exit}')"
fi

PROCS="$(ps -A 2>/dev/null | grep -oE 'airodump-ng|aireplay-ng|aircrack-ng|hydra|nmap|nuclei' | sort -u | tr '\n' ' ')"
echo "USB=${U:-none}"
echo "MODE=${M:-none}"
echo "DRV=${D:-none}"
echo "PROCS=${PROCS:-idle}"
echo "MOD=$(getprop ro.product.model 2>/dev/null || echo ?)"
echo "AND=$(getprop ro.build.version.release 2>/dev/null || echo ?)"
echo "KER=$(uname -r 2>/dev/null || echo ?)"
echo "MAG=$(magisk -v 2>/dev/null || echo Magisk)"
echo "TEMP=$(awk '{printf "%.1fC", $1/10}' /sys/class/power_supply/battery/temp 2>/dev/null || echo ?)"
echo "BSTAT=$(cat /sys/class/power_supply/battery/status 2>/dev/null || echo ?)"
echo "UP=$(awk '{printf "%dh %dm", $1/3600, ($1%3600)/60}' /proc/uptime 2>/dev/null || echo ?)"
