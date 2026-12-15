$ErrorActionPreference = "Stop"

$BaseUrl = if ($env:BASE_URL) { $env:BASE_URL } else { "http://127.0.0.1:7457" }

function Show-Json($Payload) {
    $Payload | ConvertTo-Json -Depth 10
}

Write-Host "=== 1. Root & Health Check ===" -ForegroundColor Cyan
try {
    Invoke-RestMethod -Method Get -Uri "$BaseUrl/" | Show-Json
} catch {
    Write-Warning "GET / mengembalikan error: $($_.Exception.Message)"
}
Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/health" | Show-Json

Write-Host "=== 2. GET Courses (Awal) ===" -ForegroundColor Cyan
Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/courses" | Show-Json

Write-Host "=== 3. POST Course Baru ===" -ForegroundColor Cyan
$CourseBody = @{
    title         = "Pengolahan Tanah untuk Tanaman Sehat"
    slug          = "pengolahan-tanah-test"
    excerpt       = "Langkah menyiapkan lahan sebelum tanam."
    body_markdown = "# Pengolahan Tanah`n`nBajak sawah saat tanah lembap."
    category      = "Pengolahan Tanah"
    status        = "published"
} | ConvertTo-Json

$CreatedCourse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/courses" `
    -ContentType "application/json" -Body $CourseBody
$CreatedCourse | Show-Json

$CourseId = $CreatedCourse.data.id
Write-Host "Created Course ID: $CourseId"

Write-Host "=== 4. GET Course by Slug & Query Filter ===" -ForegroundColor Cyan
Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/courses/pengolahan-tanah-test" | Show-Json
Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/courses?status=published&q=Tanah" | Show-Json

if ($CourseId) {
    Write-Host "=== 5. PUT Update Course ($CourseId) ===" -ForegroundColor Cyan
    $CourseUpdate = @{
        title  = "Pengolahan Tanah (Diperbarui)"
        status = "published"
    } | ConvertTo-Json

    Invoke-RestMethod -Method Put -Uri "$BaseUrl/api/courses/$CourseId" `
        -ContentType "application/json" -Body $CourseUpdate | Show-Json

    Write-Host "=== 6. DELETE Course ($CourseId) ===" -ForegroundColor Cyan
    Invoke-RestMethod -Method Delete -Uri "$BaseUrl/api/courses/$CourseId" | Show-Json
}

Write-Host "=== 7. GET Videos (Awal) ===" -ForegroundColor Cyan
Invoke-RestMethod -Method Get -Uri "$BaseUrl/api/videos" | Show-Json

Write-Host "=== 8. POST Video Baru ===" -ForegroundColor Cyan
$VideoBody = @{
    title            = "Menyiapkan Lahan Tanam"
    slug             = "menyiapkan-lahan-tanam-test"
    youtube_id       = "dQw4w9WgXcQ"
    description      = "Panduan singkat mengolah lahan."
    category         = "Pengolahan Tanah"
    duration_seconds = 270
    is_published     = 1
} | ConvertTo-Json

$CreatedVideo = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/videos" `
    -ContentType "application/json" -Body $VideoBody
$CreatedVideo | Show-Json

$VideoId = $CreatedVideo.data.id
Write-Host "Created Video ID: $VideoId"

if ($VideoId) {
    Write-Host "=== 9. PUT Update Video ($VideoId) ===" -ForegroundColor Cyan
    $VideoUpdate = @{
        title        = "Menyiapkan Lahan Tanam (Revisi)"
        is_published = 1
    } | ConvertTo-Json

    Invoke-RestMethod -Method Put -Uri "$BaseUrl/api/videos/$VideoId" `
        -ContentType "application/json" -Body $VideoUpdate | Show-Json

    Write-Host "=== 10. DELETE Video ($VideoId) ===" -ForegroundColor Cyan
    Invoke-RestMethod -Method Delete -Uri "$BaseUrl/api/videos/$VideoId" | Show-Json
}

Write-Host "=== Selesai ===" -ForegroundColor Green
