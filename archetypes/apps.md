---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
slug: "{{ .File.ContentBaseName }}"
description: ""
date: {{ .Date }}
lastmod: {{ .Date }}
release_date: "{{ now.Format "2006-01-02" }}"
version: "1.0.0"
status: "beta"
featured: false
app_type: "Desktop App"
os: ["Windows"]
formats: ["EXE", "ZIP"]
github_repo: ""
download_url: ""
file_size: ""
sha256: ""
license: ""
requirements: ""
features: []
changelog: []
draft: true
---
