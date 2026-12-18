<#
.SYNOPSIS
PowerShell runner for standalone skill repository sql-relational-schema-normalization.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/sql-relational-schema-normalization'
)

$ErrorActionPreference = 'Stop'
$SkillId = '051'
$SkillSlug = 'sql-relational-schema-normalization'
$RepoUrl = 'https://github.com/vbc-official/sql-relational-schema-normalization.git'

$RequiredInputs = @(
    @{ Field = 'Domain Entities & Cardinality'; Detail = 'Entity list with 1:1, 1:N, and M:N relationships plus lifecycle ownership.' },
    @{ Field = 'Access Patterns & Read/Write Ratio'; Detail = 'Top 10 queries, write frequency, and latency targets (p95/p99).' },
    @{ Field = 'Deletion & Retention Rules'; Detail = 'Whether child records cascade, restrict, or soft-archive on parent removal.' },
    @{ Field = 'Target RDBMS Engine'; Detail = 'PostgreSQL, MySQL/InnoDB, or SQLite version and extension constraints.' }
)
$Checklist = @(
    'Normalized DDL migration script with explicit PKs, FKs, NOT NULL, and UNIQUE constraints.',
    'Entity-Relationship Diagram (ERD) documenting cardinality and ownership boundaries.',
    'Foreign key index coverage audit confirming zero unindexed FK columns.',
    'Denormalization justification log for any intentional 3NF exceptions.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Relational Data Modeling, Normalization, and Foreign Key Integrity'
            Category = 'Database & SQL Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
