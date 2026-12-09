# -*- mode: python ; coding: utf-8 -*-
"""同一份頁面打包成 Windows EXE。在 Windows 執行：pyinstaller packaging/starter.spec"""

import os

root = os.path.abspath(os.path.join(SPECPATH, ".."))
names = [
    "index.html",
    "shell.css",
    "shell.js",
    "shell-logic.js",
    "app.js",
    "app.config.js",
    "releases.json",
]
datas = [(os.path.join(root, name), ".") for name in names]
hidden = []
try:
    from PyInstaller.utils.hooks import collect_all

    package_datas, package_binaries, package_hidden = collect_all("webview")
    datas += package_datas
    binaries = package_binaries
    hidden += package_hidden
except Exception:
    binaries = []

a = Analysis(
    [os.path.join(root, "host.py")],
    pathex=[root],
    binaries=binaries,
    datas=datas,
    hiddenimports=hidden + ["webview", "clr"],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
)
pyz = PYZ(a.pure)
exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="Starter",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
