"use client";

import { useState } from "react";
import { LogConsole } from "@/components/ui/log-console";
import { DEFAULT_RANGE_TABS, RangeTabs, type DefaultRangeTab } from "@/components/ui/range-tabs";

const SAMPLE_LOG = `[INFO] 作业 jid=abc123 已提交
[INFO] Source HIS.ods_visit → ODS 开始拉取
[WARN] 复制槽积压 128 条，等待确认
[INFO] 本窗口写入 2,450 条
[ERROR] 目标表 ods_lis_report 字段映射校验失败：result_id
[INFO] 重试 1/3…`;

export function LogRangeGallery() {
  const [range, setRange] = useState<DefaultRangeTab>("7d");
  const [follow, setFollow] = useState(true);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="type-aux text-muted-foreground">RangeTabs：统一 24h / 7d / 30d 文案；也可传入自定义 options。</p>
        <RangeTabs value={range} onChange={setRange} options={DEFAULT_RANGE_TABS} />
        <p className="type-caption text-muted-foreground">当前选中：{range}</p>
      </div>

      <LogConsole
        title="执行日志样例"
        description="跟随 / 暂停 / 复制；内容为规范页假数据。"
        text={SAMPLE_LOG}
        follow={follow}
        onFollowChange={setFollow}
        expanded
      />

      <div className="max-w-md space-y-2">
        <p className="type-aux text-muted-foreground">compact：抽屉探测输出（无卡片壳）。</p>
        <LogConsole compact tone="ok" text={"host=127.0.0.1\nport=5432\nversion=16.2\nok"} title="探测" showFollow={false} showCopy={false} />
      </div>
    </div>
  );
}
