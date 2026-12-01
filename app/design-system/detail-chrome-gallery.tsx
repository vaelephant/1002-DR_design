"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { CodeSnippet } from "@/components/ui/code-snippet";
import { ConfirmDialog, useConfirmDialog } from "@/components/ui/confirm-dialog";
import { CopyButton } from "@/components/ui/copy-button";
import { DescriptionList } from "@/components/ui/description-list";
import { DetailDrawer } from "@/components/ui/detail-drawer";
import { StatusBadge } from "@/components/ui/status";

export function DetailChromeGallery() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { ask, dialog } = useConfirmDialog();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border p-4">
        <CopyButton text="df-demo-token-123" />
        <CopyButton text="curl 'https://example.local/api'" size="sm" variant="outline">
          复制命令
        </CopyButton>
        <span className="type-aux text-muted-foreground">CopyButton：图标 / 文案两种；成功走 aria-live</span>
      </div>

      <CodeSnippet
        title="CodeSnippet"
        language="sql"
        code={"select patient_id, visit_id\nfrom dwd_visit\nwhere admit_date >= current_date - interval '7' day;"}
      />

      <div className="rounded-xl border border-dashed border-border p-4">
        <DescriptionList
          items={[
            { label: "标识符", value: "DE01.00.001", mono: true, copy: "DE01.00.001" },
            { label: "版本", value: "1.0" },
            { label: "状态", value: <StatusBadge tone="ok">已发布</StatusBadge> },
            { label: "数据类型", value: "S1", mono: true },
            {
              label: "定义",
              value: "样例说明文字，用于检查两列布局下的长文本换行与留白。",
              span: 2,
            },
          ]}
        />
        <p className="mt-3 type-aux text-muted-foreground">DescriptionList：1/2 列、等宽、可选复制</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => setDrawerOpen(true)}>
          打开 DetailDrawer
        </Button>
        <Button type="button" variant="destructive" onClick={() => setConfirmOpen(true)}>
          打开 ConfirmDialog
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            ask({
              title: "用 hook 确认？",
              description: "useConfirmDialog 适合一页多处危险操作共用一个对话框。",
              destructive: true,
              confirmLabel: "确认示例",
              onConfirm: () => undefined,
            })
          }
        >
          useConfirmDialog
        </Button>
      </div>

      <DetailDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        title="样例资料"
        status={<StatusBadge tone="warn">待审核</StatusBadge>}
        description={<span className="font-mono">DOC-000001</span>}
        size="md"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setDrawerOpen(false)}>
              关闭
            </Button>
            <Button type="button">主操作</Button>
          </>
        }
      >
        <DescriptionList
          columns={1}
          items={[
            { label: "类别", value: "入院记录" },
            { label: "来源", value: "EMR" },
            { label: "说明", value: "滚动内容区；底部操作钉住不随内容滚走。" },
          ]}
        />
      </DetailDrawer>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="确认废止该样例？"
        description="仅演示对话框样式与危险按钮，不会写入任何业务数据。"
        confirmLabel="废止"
        destructive
        onConfirm={() => undefined}
      />
      {dialog}
    </div>
  );
}
