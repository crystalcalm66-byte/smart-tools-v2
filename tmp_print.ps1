 $i = 480
 Get-Content js/shared.js | Select-Object -Skip 480 -First 220 | ForEach-Object { $i++; '{0:D4}: {1}' -f $i, $_ }
