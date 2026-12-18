"use client";

// Fork: mails with one of these labels are never trashed automatically, e.g.
// receipts that must be kept: not by delete rules, not by the 14-day switch,
// not by deleting all mails of a sender.
import { Trans, useLingui } from "@lingui/react/macro";
import { useAction } from "next-safe-action/hooks";
import { useEffect, useState } from "react";
import { SettingCard } from "@/components/SettingCard";
import { toastError, toastSuccess } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEmailAccountFull } from "@/hooks/useEmailAccountFull";
import { useLabels } from "@/hooks/useLabels";
import { saveProtectedLabelsAction } from "@/utils/actions/protected-labels";

export function ProtectedLabelsSetting() {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);
  const { data } = useEmailAccountFull();
  const names = data?.protectedLabelNames ?? [];
  const joined = names.join(", ");

  return (
    <SettingCard
      title={t`Never delete`}
      description={
        names.length
          ? t`Mails with these labels are never deleted automatically: ${joined}`
          : t`Choose labels whose mails are never deleted automatically, e.g. receipts.`
      }
      right={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Trans>Edit</Trans>
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                <Trans>Never delete</Trans>
              </DialogTitle>
              <DialogDescription>
                <Trans>
                  Delete rules, the 14-day switch and deleting all mails of a
                  sender leave mails with these labels alone. Deleting a single
                  mail by hand still works.
                </Trans>
              </DialogDescription>
            </DialogHeader>
            {open && (
              <ProtectedLabelsForm
                saved={names}
                onSaved={() => setOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>
      }
    />
  );
}

function ProtectedLabelsForm({
  saved,
  onSaved,
}: {
  saved: string[];
  onSaved: () => void;
}) {
  const { t } = useLingui();
  const { data, mutate } = useEmailAccountFull();
  const { userLabels } = useLabels();
  const [selected, setSelected] = useState(new Set(saved));

  useEffect(() => setSelected(new Set(saved)), [saved]);

  const { execute, isExecuting } = useAction(
    saveProtectedLabelsAction.bind(null, data?.id ?? ""),
    {
      onSuccess: () => {
        mutate();
        toastSuccess({ description: t`Saved` });
        onSaved();
      },
      onError: () => toastError({ description: t`Could not save` }),
    },
  );

  const toggle = (name: string, checked: boolean) => {
    const next = new Set(selected);
    if (checked) next.add(name);
    else next.delete(name);
    setSelected(next);
  };

  return (
    <div className="space-y-4">
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {userLabels.map((label) => (
          <div key={label.id} className="flex items-center gap-2 text-sm">
            <Checkbox
              id={`protected-${label.id}`}
              checked={selected.has(label.name)}
              onCheckedChange={(checked) =>
                toggle(label.name, checked === true)
              }
            />
            <label htmlFor={`protected-${label.id}`}>{label.name}</label>
          </div>
        ))}
      </div>
      <Button
        loading={isExecuting}
        onClick={() => execute({ labelNames: [...selected] })}
      >
        <Trans>Save</Trans>
      </Button>
    </div>
  );
}
