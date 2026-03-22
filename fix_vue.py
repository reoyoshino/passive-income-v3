import re

# Read the file with UTF-8 encoding
with open('E:/WorkBuddy/workspace/passive-income-v3/src/components/panels/AchievementsPanel.vue', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix corrupted badge content
content = re.sub(r'<span class="badge-star">[^<]*</span>', '<span class="badge-star">★</span>', content)
content = re.sub(r'<div class="badge-check">[^<]*</div>', '<div class="badge-check">✓</div>', content)

# Write back
with open('E:/WorkBuddy/workspace/passive-income-v3/src/components/panels/AchievementsPanel.vue', 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed successfully")
