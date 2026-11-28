on run
	set bundlePath to POSIX path of (path to me)
	set installerPath to bundlePath & "Contents/Resources/install.sh"
	tell application "Terminal"
		activate
		do script "/bin/bash " & quoted form of installerPath
	end tell
end run
