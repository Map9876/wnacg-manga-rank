#!/bin/bash
# 实时监控 aria2c 下载进度

echo "=========================================="
echo "  我爱你游戏 动漫第06集 - 下载监控"
echo "  文件: [shincaps] Aishiteru Game wo Owarasetai - 06"
echo "  大小: 2.4 GiB (1440x1080 MPEG2 AAC)"
echo "=========================================="
echo ""
echo "正在监控 aria2c 后台任务 (task_id: K6BEVu)..."
echo "按 Ctrl+C 退出监控"
echo ""

while true; do
    # 检查文件大小
    file_path="/workspace/downloads/[shincaps] Aishiteru Game wo Owarasetai - 06 (BS-EX 1440x1080 MPEG2 AAC).ts"
    if [ -f "$file_path" ]; then
        size=$(du -h "$file_path" 2>/dev/null | cut -f1)
        echo -ne "\r[$(date '+%H:%M:%S')] 已下载: ${size} / 2.4GiB | "
    else
        echo -ne "\r[$(date '+%H:%M:%S')] 已下载: 0B / 2.4GiB | "
    fi

    # 检查 aria2c 进程
    if pgrep -x aria2c > /dev/null; then
        echo -n "状态: 运行中 | "
        # 获取连接数
        connections=$(ss -tun | grep -c "6948" 2>/dev/null || echo "0")
        echo -n "连接: ${connections}个"
    else
        echo -n "状态: 已停止"
    fi
    echo ""
    sleep 5
done
