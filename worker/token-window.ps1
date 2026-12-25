# Окно для ввода токена. Токен печатается только в connect.mjs и никуда не сохраняется.
param([string]$Note = '')
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()
$f = New-Object Windows.Forms.Form -Property @{ Text = 'LUMINA: токен бота'; ClientSize = '620,190'; StartPosition = 'CenterScreen'; TopMost = $true; FormBorderStyle = 'FixedDialog'; MaximizeBox = $false; MinimizeBox = $false; Font = (New-Object Drawing.Font 'Segoe UI', 11) }
$l = New-Object Windows.Forms.Label -Property @{ Text = 'Вставьте токен бота из @BotFather:'; Location = '20,18'; AutoSize = $true }
$t = New-Object Windows.Forms.TextBox -Property @{ Name = 'token'; Location = '20,50'; Width = 580 }
$n = New-Object Windows.Forms.Label -Property @{ Text = $Note; Location = '20,86'; Size = '580,40'; ForeColor = 'Firebrick' }
$p = New-Object Windows.Forms.Button -Property @{ Text = 'Вставить'; Location = '20,134'; Size = '150,38' }
$ok = New-Object Windows.Forms.Button -Property @{ Name = 'ok'; Text = 'Подключить'; Location = '450,134'; Size = '150,38'; DialogResult = 'OK' }
$p.Add_Click({ $t.Text = [Windows.Forms.Clipboard]::GetText().Trim(); $t.Focus() })
$f.AcceptButton = $ok
$f.Controls.AddRange(@($l, $t, $n, $p, $ok))
$f.Add_Shown({ $f.Activate(); $t.Focus() })
if ($f.ShowDialog() -eq 'OK') { [Console]::Out.Write($t.Text.Trim()) } else { exit 1 }
