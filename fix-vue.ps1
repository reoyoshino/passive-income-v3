$content = Get-Content "E:\WorkBuddy\workspace\passive-income-v3\src\components\panels\AchievementsPanel.vue" -Raw -Encoding UTF8
$content = $content -replace [char]0xfffd, ''
$content = $content -replace 'badge-star>[^<]*</span>', 'badge-star>★</span>'
$content = $content -replace 'badge-check>[^<]*</div>', 'badge-check>✓</div>'
$content | Set-Content "E:\WorkBuddy\workspace\passive-income-v3\src\components\panels\AchievementsPanel.vue" -Encoding UTF8
Write-Output "Fixed"
