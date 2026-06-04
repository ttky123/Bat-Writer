; Run before installer UI appears
; If a previous version exists, silently uninstall it first to remove stale files
!macro customInit
  ReadRegStr $R0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.batwriter.app" "QuietUninstallString"
  StrCmp $R0 "" +2
    ExecWait '$R0'
!macroend
