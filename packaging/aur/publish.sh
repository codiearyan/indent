#!/usr/bin/env bash
# Builds the AUR package for a release and pushes it. Runs as root in an archlinux:base-devel
# container: release.yml calls it with TAG (v1.2.3) and AUR_SSH_PRIVATE_KEY.
set -euo pipefail

version="${TAG#v}"
here="$(cd "$(dirname "$0")" && pwd)"
pacman -Syu --noconfirm --needed git openssh pacman-contrib >/dev/null

# makepkg refuses to run as root.
useradd --create-home builder
work=/home/builder/indent-app-bin
install -d -o builder "$work"
cp "$here/indent-app-bin/PKGBUILD" "$work/"
sed -i "s/^pkgver=.*/pkgver=$version/; s/^pkgrel=.*/pkgrel=1/" "$work/PKGBUILD"
chown -R builder "$work"
# The checksums of this release's files, then a real build, so a broken package never reaches the AUR.
su builder -c "cd $work && updpkgsums && makepkg --noconfirm --cleanbuild && makepkg --printsrcinfo > .SRCINFO"

install -d -m 700 ~/.ssh
printf '%s\n' "$AUR_SSH_PRIVATE_KEY" > ~/.ssh/aur
chmod 600 ~/.ssh/aur
ssh-keyscan -t ed25519 aur.archlinux.org >> ~/.ssh/known_hosts 2>/dev/null
export GIT_SSH_COMMAND='ssh -i ~/.ssh/aur'

git clone ssh://aur@aur.archlinux.org/indent-app-bin.git /tmp/aur
cp "$work/PKGBUILD" "$work/.SRCINFO" /tmp/aur/
cd /tmp/aur
git config user.name 'Aryan Bhati'
git config user.email '123343302+codiearyan@users.noreply.github.com'
git add PKGBUILD .SRCINFO
git diff --cached --quiet && { echo "The AUR already has $version."; exit 0; }
git commit -m "Update to $version"
git push origin HEAD:master
