#!/bin/bash

# Script to replace lucide-react imports with Gems24 IconMap
# Run this from the project root

echo "Replacing lucide-react imports with Gems24 IconMap..."

# Find all files that import from lucide-react
files=$(grep -rl "from ['\"]lucide-react['\"]" src --include="*.jsx" --include="*.js")

if [ -z "$files" ]; then
  echo "No files found with lucide-react imports."
  exit 0
fi

echo "Found $(echo "$files" | wc -l) files to update."

# Process each file
for file in $files; do
  echo "Processing: $file"

  # Replace the import statement
  # This handles both single and multi-line imports
  sed -i '' 's/from ["'"'"']lucide-react["'"'"']/from "@\/components\/icons\/IconMap"/g' "$file"

done

echo "Done! All lucide-react imports have been replaced with Gems24 IconMap."
echo "Please run 'npm run build' to verify there are no issues."
