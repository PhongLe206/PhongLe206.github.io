---
title: "{{ replace (replaceRE "^[0-9]{4}-[0-9]{2}-[0-9]{2}-" "" .File.ContentBaseName) "-" " " | title }}"
slug: "{{ replaceRE "^[0-9]{4}-[0-9]{2}-[0-9]{2}-" "" .File.ContentBaseName }}"
description: ""
date: {{ .Date }}
lastmod: {{ .Date }}
draft: true
featured: false
categories: ["Hướng dẫn"]
tags: []
showComments: true
math: false
---
