#!/data/data/com.termux/files/usr/bin/sh
C='\033[1;36m'; G='\033[1;32m'; R='\033[1;31m'; Y='\033[1;33m'; W='\033[1;37m'; M='\033[1;35m'; D='\033[0;37m'; N='\033[0m'

# Auto-mount chroot silently if unmounted & fetch USB/Chroot telemetry in 1 root call
EVAL_OUT="$(su -mm -c '
  CH="/data/local/stryker/release"
  if [ ! -d "$CH/proc/1" ] || [ ! -d "$CH/sys/class/net" ]; then
    sh /data/adb/service.d/stryker_mount.sh >/dev/null 2>&1
    sh /data/local/stryker/sync_dns.sh >/dev/null 2>&1
  fi
  [ -d "$CH/proc/1" ] && CH_S="MOUNTED" || CH_S="UNMOUNTED"
  USB_IF=""; USB_M="none"
  for p in /sys/class/net/wlan*; do
    [ -e "$p" ] || continue
    case "$(readlink -f "$p/device" 2>/dev/null)" in
      *usb*) USB_IF="${p##*/}" ;;
    esac
  done
  if [ -n "$USB_IF" ] && [ "$CH_S" = "MOUNTED" ]; then
    USB_M="$(/data/adb/magisk/busybox env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin /data/adb/magisk/busybox chroot "$CH" iw dev "$USB_IF" info 2>/dev/null | awk "/type/{print \$2; exit}")"
  fi
  echo "CH_S=$CH_S; USB_IF=${USB_IF:-none}; USB_M=${USB_M:-none}"
' 2>/dev/null)"
eval "$EVAL_OUT" 2>/dev/null

RAM_S="$(awk '/^MemTotal:/{t=$2}/^MemAvailable:/{a=$2}/^MemFree:/{f=$2}END{if(a==0)a=f;u=t-a;printf "%d/%dMB (%d%%)",u/1024,t/1024,(t>0?int(u*100/t):0)}' /proc/meminfo 2>/dev/null)"
BAT_C="$(cat /sys/class/power_supply/battery/capacity 2>/dev/null || echo '?')"
W0_IP="$(ip -4 addr show wlan0 2>/dev/null | awk '/inet /{print $2; exit}')"
CAP_N="$(ls -1 /storage/emulated/0/Stryker/captured /storage/emulated/0/Stryker/hs 2>/dev/null | grep -c '\.cap$')"
WL_N="$(ls -1 /storage/emulated/0/Stryker/wordlists 2>/dev/null | grep -c '.')"
[ "$CH_S" = "MOUNTED" ] && CH_COL="${G}MOUNTED${N}" || CH_COL="${R}UNMOUNTED${N}"

clear
printf "${C}╔══════════════════════════════════════════════════╗${N}\n"
printf "${C}║${M}    ⚡ KRI WI-FI & RE LAB  ${W}[Zsh • ARMv7 • Root]    ${C}║${N}\n"
printf "${C}╠══════════════════════════════════════════════════╣${N}\n"
printf "${C}║${N} RAM: ${W}%-16s${N} Bat: ${Y}%3s%%${N}  Chroot: %b\n" "$RAM_S" "$BAT_C" "$CH_COL"
printf "${C}║${N} wlan0: ${W}%-15s${N} USB(%s): ${G}%s${N}\n" "${W0_IP:-no-ip}" "${USB_IF:-none}" "${USB_M:-none}"
printf "${C}║${N} Data : ${W}%s .cap${N} | ${W}%s wordlists${N} | Stryker: ${G}LINKED${N}\n" "${CAP_N:-0}" "${WL_N:-0}"
printf "${C}╠══════════════════════════════════════════════════╣${N}\n"
printf "${C}║${Y}  ui${D}     : Lab UI Menu    ${Y}doc${D}   : Stryker Doctor ${C}║${N}\n"
printf "${C}║${Y}  crack${D}  : Fast Crack     ${Y}fix${D}   : Remount + DNS  ${C}║${N}\n"
printf "${C}║${Y}  mon${D}    : wlan1 Monitor  ${Y}man${D}   : wlan1 Managed  ${C}║${N}\n"
printf "${C}║${Y}  alpine${D} : Chroot Bash    ${Y}sdata${D} : Stryker Folder ${C}║${N}\n"
printf "${C}║${Y}  hud${D}    : Refresh Banner ${Y}app${D}   : Open Stryker   ${C}║${N}\n"
printf "${C}║${Y}  webhud${D} : Web HUD Chrome ${Y}ui${D}    : Lab UI Menu    ${C}║${N}\n"
printf "${C}╚══════════════════════════════════════════════════╝${N}\n\n"
