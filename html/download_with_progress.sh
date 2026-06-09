#!/bin/bash

MAGNET="magnet:?xt=urn:btih:3ee97b415d45211995d1fc9a01b3e895a02bed7f&dn=%5Bshincaps%5D%20Aishiteru%20Game%20wo%20Owarasetai%20-%2006%20%28BS-EX%201440x1080%20MPEG2%20AAC%29.ts&tr=http%3A%2F%2Fnyaa.tracker.wf%3A7777%2Fannounce&tr=udp%3A%2F%2Fopen.stealth.si%3A80%2Fannounce&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce&tr=udp%3A%2F%2Fexodus.desync.com%3A6969%2Fannounce&tr=udp%3A%2F%2Ftracker.torrent.eu.org%3A451%2Fannounce"

DOWNLOAD_DIR="/workspace/downloads"

mkdir -p "$DOWNLOAD_DIR"

echo "=========================================="
echo "开始下载: 我爱你游戏 动漫第06集"
echo "下载目录: $DOWNLOAD_DIR"
echo "=========================================="
echo ""

# 使用aria2c下载，实时解析输出显示速度和下载量
aria2c \
  --dir="$DOWNLOAD_DIR" \
  --seed-time=0 \
  --bt-stop-timeout=120 \
  --summary-interval=1 \
  --enable-color=false \
  --console-log-level=notice \
  "$MAGNET" 2>&1 | while IFS= read -r line; do
    
    # 解析下载进度行 (包含下载速度和已下载量)
    if echo "$line" | grep -qE "^\[#.*#[0-9a-f]+"; then
        # 提取下载速度
        speed=$(echo "$line" | grep -oP '[\d.]+[KMGT]?i?B/s' | head -1)
        # 提取已下载量
        downloaded=$(echo "$line" | grep -oP '/([\d.]+[KMGT]?i?B)' | sed 's/\///' | head -1)
        # 提取进度百分比
        progress=$(echo "$line" | grep -oP '[\d.]+%' | head -1)
        # 提取已用时间
        time_used=$(echo "$line" | grep -oP '[\dhms]+' | tail -1)
        
        if [ -n "$speed" ]; then
            clear
            echo "=========================================="
            echo "  我爱你游戏 动漫第06集 - 下载中"
            echo "=========================================="
            echo ""
            echo "  进度:     ${progress:-N/A}"
            echo "  已下载:   ${downloaded:-N/A}"
            echo "  速度:     ${speed:-N/A}"
            echo "  已用时间: ${time_used:-N/A}"
            echo ""
            echo "=========================================="
        fi
    fi
    
    # 显示完成消息
    if echo "$line" | grep -q "Download complete"; then
        echo ""
        echo "✓ 下载完成!"
        echo "文件保存在: $DOWNLOAD_DIR"
    fi
    
    # 显示错误消息
    if echo "$line" | grep -qi "error\|failed"; then
        echo "错误: $line"
    fi
done

echo ""
echo "下载进程结束"
