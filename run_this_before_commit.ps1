$ErrorActionPreference = 'Stop'

$repoRoot = $PSScriptRoot
$sideQuestRoot = Join-Path $repoRoot 'assets\side-quests'
$manifestJsonPath = Join-Path $sideQuestRoot 'manifest.json'
$manifestJsPath = Join-Path $sideQuestRoot 'manifest.js'
$mediaExtensions = @('.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.mp4', '.webm', '.mov')

if (-not (Test-Path -LiteralPath $sideQuestRoot)) {
  throw "Missing Side Quests folder: $sideQuestRoot"
}

$manifest = [ordered]@{}
Get-ChildItem -LiteralPath $sideQuestRoot -Directory | Sort-Object Name | ForEach-Object {
  $galleryKey = $_.Name.ToLowerInvariant() -replace '[^a-z0-9]+', '-'
  $mediaFiles = @(
    Get-ChildItem -LiteralPath $_.FullName -File |
      Where-Object { $mediaExtensions -contains $_.Extension.ToLowerInvariant() } |
      Sort-Object @{ Expression = {
          if ($_.BaseName -match '^\d+$') { [int]$_.BaseName } else { [int]::MaxValue }
        } }, Name
  )

  if ($mediaFiles.Count -gt 0) {
    $temporaryFiles = @()
    for ($index = 0; $index -lt $mediaFiles.Count; $index++) {
      $file = $mediaFiles[$index]
      $temporaryName = ".gallery-renaming-$([guid]::NewGuid().ToString('N'))$($file.Extension)"
      Rename-Item -LiteralPath $file.FullName -NewName $temporaryName
      $temporaryFiles += Get-Item -LiteralPath (Join-Path $_.FullName $temporaryName)
    }

    $renamedFiles = @()
    for ($index = 0; $index -lt $temporaryFiles.Count; $index++) {
      $file = $temporaryFiles[$index]
      $targetName = "{0}{1}" -f ($index + 1), $file.Extension.ToLowerInvariant()
      $targetPath = Join-Path $_.FullName $targetName
      if (Test-Path -LiteralPath $targetPath) {
        throw "Cannot rename gallery safely because the target already exists: $targetPath"
      }
      Rename-Item -LiteralPath $file.FullName -NewName $targetName
      $renamedFiles += Get-Item -LiteralPath $targetPath
    }

    $manifest[$galleryKey] = @(
      $renamedFiles | ForEach-Object {
        $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/')
      }
    )
  }
}

$manifestJson = $manifest | ConvertTo-Json -Depth 5
$manifestJson | Set-Content -LiteralPath $manifestJsonPath -Encoding utf8
"window.galleryManifest = $manifestJson;" | Set-Content -LiteralPath $manifestJsPath -Encoding utf8

Write-Host "Updated gallery manifests:"
Write-Host "  $manifestJsonPath"
Write-Host "  $manifestJsPath"
foreach ($gallery in $manifest.GetEnumerator()) {
  Write-Host ("  {0}: {1} media file(s)" -f $gallery.Key, @($gallery.Value).Count)
}

# Report assets that are not referenced directly by site code. Dynamic tile packs
# are intentionally excluded because script.js constructs their paths at runtime.
$sourceFiles = @(
  (Join-Path $repoRoot 'index.html'),
  (Join-Path $repoRoot 'js\script.js'),
  (Join-Path $repoRoot 'css\styles.css'),
  $manifestJsonPath,
  $manifestJsPath,
  $PSCommandPath
) | Where-Object { Test-Path -LiteralPath $_ }
$sourceText = ($sourceFiles | ForEach-Object { Get-Content -LiteralPath $_ -Raw }) -join "`n"
$protectedRoots = @()
$unused = @(
  Get-ChildItem -LiteralPath (Join-Path $repoRoot 'assets') -File -Recurse |
    Where-Object {
      $relative = $_.FullName.Substring($repoRoot.Length + 1).Replace('\', '/')
      $protected = $protectedRoots | Where-Object { $relative.StartsWith("assets/packs/$_/") }
      -not $protected -and
      $sourceText.IndexOf($_.Name, [System.StringComparison]::OrdinalIgnoreCase) -lt 0
    }
)

if ($unused.Count -gt 0) {
  Write-Host "`nPotentially unused asset files (review before deleting):" -ForegroundColor Yellow
  $unused | ForEach-Object { Write-Host ("  " + $_.FullName.Substring($repoRoot.Length + 1)) }
  Write-Host "No files were deleted automatically. Remove only after reviewing this list." -ForegroundColor Yellow
} else {
  Write-Host "`nNo potentially unused non-pack assets found."
}


