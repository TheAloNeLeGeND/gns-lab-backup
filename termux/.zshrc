# Fast History & Completion
HISTFILE=~/.zsh_history
HISTSIZE=3000
SAVEHIST=3000
setopt SHARE_HISTORY HIST_IGNORE_DUPS AUTO_CD INTERACTIVE_COMMENTS
autoload -Uz compinit && compinit -C
zstyle ':completion:*' menu select
zstyle ':completion:*' matcher-list 'm:{a-z}={A-Z}'

# Cyber Dark Theme Prompt (Green arrow = OK, Red = Error)
setopt PROMPT_SUBST
PROMPT='%F{cyan}╭─%f%F{magenta}⚡%f%F{white}%Bkri@lab%b%f %F{cyan}[%F{green}%~%F{cyan}]%f
%F{cyan}╰─%(?.%F{yellow}❯%f.%F{red}❯%f) '
RPROMPT='%F{242}[%T]%f'

# Stryker + Termux Unified Shortcuts
alias ui='lab-ui'
alias doc='stryker-doctor'
alias fix='stryker-doctor --fix'
alias crack='stryker-crack'
alias hud='~/.lab_banner.sh'
alias sdata='cd /storage/emulated/0/Stryker && ls -la'
alias app='su -mm -c "am start -n com.zalexdev.stryker/.MainActivity >/dev/null 2>&1"'
alias alpine='su -mm -c "/data/adb/magisk/busybox env -i PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin HOME=/root TERM=xterm-256color /data/adb/magisk/busybox chroot /data/local/stryker/release /usr/bin/python3 -c '\''import pty; pty.spawn(\"/bin/bash\")'\''"'
alias mon='su -mm -c "/data/adb/magisk/busybox env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin /data/adb/magisk/busybox chroot /data/local/stryker/release sh -c \"ip link set wlan1 down && iw dev wlan1 set type monitor && ip link set wlan1 up\" && echo \"wlan1 -> MONITOR\""'
alias man='su -mm -c "/data/adb/magisk/busybox env -i PATH=/usr/sbin:/usr/bin:/sbin:/bin /data/adb/magisk/busybox chroot /data/local/stryker/release sh -c \"ip link set wlan1 down && iw dev wlan1 set type managed && ip link set wlan1 up\" && echo \"wlan1 -> MANAGED\""'
alias ll='ls -lah --color=auto'
alias c='clear'

# Launch Live Lab Banner (Auto-mounts chroot)
[ -x ~/.lab_banner.sh ] && ~/.lab_banner.sh
webhud() {
  (sleep 1 && (termux-open-url http://127.0.0.1:8080 2>/dev/null || su -mm -c "am start -a android.intent.action.VIEW -d http://127.0.0.1:8080 >/dev/null 2>&1")) &
  node ~/lab-hud.js
}
webhud() {
  (sleep 1 && (termux-open-url http://127.0.0.1:8080 2>/dev/null || su -mm -c "am start -a android.intent.action.VIEW -d http://127.0.0.1:8080 >/dev/null 2>&1")) &
  node ~/lab-hud.js
}
webhud() {
  (sleep 1 && (termux-open-url http://127.0.0.1:8080 2>/dev/null || su -mm -c "am start -a android.intent.action.VIEW -d http://127.0.0.1:8080 >/dev/null 2>&1")) &
  node ~/lab-hud.js
}
